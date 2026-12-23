import React, { useCallback, useEffect, useState } from 'react';
import Header from '../../components/Header';
import {
  ChevronRight,
  Landmark,
  CheckCircle2,
  Clock,
  MoreVertical,
  Plus,
  Settings,
  History,
  Headphones,
  Trash2,
  Star,
  X,
} from 'lucide-react';
import '../../style/profilestyle/BankAccounts.css';
import ProfileHeroCard from './ProfileHeroCard';
import { fetchProfileJson } from './profileApi';
import type {
  BankAccountItemDto,
  BankAccountsPageDto,
} from './profileApi';

const BankAccounts: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'Bank Accounts' | 'Settlement Preferences' | 'Transaction History'>('Bank Accounts');
  const [data, setData] = useState<BankAccountsPageDto | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const [showAddModal, setShowAddModal] = useState(false);
  const [viewAccount, setViewAccount] = useState<BankAccountItemDto | null>(null);
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    bankName: '',
    accountHolderName: '',
    accountNumber: '',
    ifscCode: '',
    branchName: '',
    setAsPrimary: true,
  });
  const [bankBookFile, setBankBookFile] = useState<File | null>(null);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const errs: Record<string, string> = {};
    const lettersAndSpaces = /^[A-Za-z\s]+$/;
    const accountNoRegex = /^\d{9,18}$/;
    const ifscRegex = /^[A-Z]{4}0[A-Z0-9]{6}$/;

    const bankName = form.bankName.trim();
    if (!bankName) {
      errs.bankName = 'Bank name is required.';
    } else if (!lettersAndSpaces.test(bankName)) {
      errs.bankName = 'Only letters and spaces are allowed.';
    }

    const holderName = form.accountHolderName.trim();
    if (!holderName) {
      errs.accountHolderName = 'Account holder name is required.';
    } else if (!lettersAndSpaces.test(holderName)) {
      errs.accountHolderName = 'Only letters and spaces are allowed.';
    }

    const accountNumber = form.accountNumber.trim();
    if (!accountNumber) {
      errs.accountNumber = 'Account number is required.';
    } else if (!accountNoRegex.test(accountNumber)) {
      errs.accountNumber = 'Enter a valid account number (9 to 18 digits).';
    }

    const ifscCode = form.ifscCode.trim().toUpperCase();
    if (!ifscCode) {
      errs.ifscCode = 'IFSC code is required.';
    } else if (!ifscRegex.test(ifscCode)) {
      errs.ifscCode = 'Enter a valid IFSC code (e.g. HDFC0001234).';
    }

    const branchName = form.branchName.trim();
    if (branchName && !lettersAndSpaces.test(branchName)) {
      errs.branchName = 'Only letters and spaces are allowed.';
    }

    if (!bankBookFile) {
      errs.bankBookFile = 'Please upload your bank passbook or cancelled cheque.';
    } else if (bankBookFile.size > 5 * 1024 * 1024) {
      errs.bankBookFile = 'File size must be 5 MB or less.';
    }

    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const loadBankAccounts = useCallback(async () => {
    setError(null);
    try {
      const response = await fetchProfileJson<BankAccountsPageDto>(
        '/profile/bank-accounts',
        'Failed to load bank accounts.'
      );
      setData(response);
      setForm((prev) => ({
        ...prev,
        accountHolderName: prev.accountHolderName || response.fullName || '',
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load bank accounts.');
    }
  }, []);

  useEffect(() => {
    void loadBankAccounts();
  }, [loadBankAccounts]);

  const handleAddAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) {
      return;
    }
    setSubmitting(true);
    setError(null);
    setStatusMessage(null);
    try {
      await fetchProfileJson<BankAccountItemDto>(
        '/profile/bank-accounts',
        'Failed to add bank account.',
        'POST',
        {
          bankName: form.bankName.trim(),
          accountHolderName: form.accountHolderName.trim(),
          accountNumber: form.accountNumber.trim(),
          ifscCode: form.ifscCode.trim().toUpperCase(),
          branchName: form.branchName.trim(),
          setAsPrimary: form.setAsPrimary,
        }
      );
      setShowAddModal(false);
      setForm({
        bankName: '',
        accountHolderName: data?.fullName || '',
        accountNumber: '',
        ifscCode: '',
        branchName: '',
        setAsPrimary: false,
      });
      setBankBookFile(null);
      setFormErrors({});
      setStatusMessage('Bank account added successfully.');
      await loadBankAccounts();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add bank account.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSetPrimary = async (accountId: number) => {
    setError(null);
    setStatusMessage(null);
    try {
      const updated = await fetchProfileJson<BankAccountItemDto>(
        `/profile/bank-accounts/${accountId}/primary`,
        'Failed to set primary bank account.',
        'PUT'
      );
      setOpenMenuId(null);
      setStatusMessage(`${updated.bankName} set as primary settlement account.`);
      await loadBankAccounts();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to set primary bank account.');
    }
  };

  const handleRemoveAccount = async (accountId: number) => {
    setError(null);
    setStatusMessage(null);
    try {
      await fetchProfileJson<void>(
        `/profile/bank-accounts/${accountId}`,
        'Failed to remove bank account.',
        'DELETE'
      );
      setOpenMenuId(null);
      setStatusMessage('Bank account removed.');
      await loadBankAccounts();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to remove bank account.');
    }
  };

  const logoBg = (logo: string) => {
    const key = (logo || '').toUpperCase();
    if (key.includes('SBI')) return '#EFF6FF';
    if (key.includes('HDFC')) return '#FEF2F2';
    if (key.includes('ICICI')) return '#FFF7ED';
    if (key.includes('AXIS')) return '#FDF2F8';
    return '#F1F5F9';
  };

  const logoColor = (logo: string) => {
    const key = (logo || '').toUpperCase();
    if (key.includes('SBI')) return '#1E40AF';
    if (key.includes('HDFC')) return '#B91C1C';
    if (key.includes('ICICI')) return '#C2410C';
    if (key.includes('AXIS')) return '#9D174D';
    return '#0F172A';
  };

  const primaryAcc = (data?.bankAccounts || []).find((a) => a.isPrimary) || (data?.bankAccounts || [])[0];

  return (
    <div className="bank-container">
      <Header />
      <main className="bank-main">
        <div className="bank-title-row">
          <h1>Bank &amp; Settlement Accounts</h1>
          <p>Manage your bank accounts for settlements, payouts and refunds.</p>
        </div>

        {error && (
          <div
            style={{
              marginBottom: '16px',
              padding: '12px 16px',
              borderRadius: '8px',
              background: '#FEF2F2',
              border: '1px solid #FECACA',
              color: '#B91C1C',
              fontSize: '13px',
            }}
          >
            {error}
          </div>
        )}

        {statusMessage && (
          <div
            style={{
              marginBottom: '16px',
              padding: '12px 16px',
              borderRadius: '8px',
              background: '#ECFDF5',
              border: '1px solid #A7F3D0',
              color: '#065F46',
              fontSize: '13px',
            }}
          >
            {statusMessage}
          </div>
        )}

        <ProfileHeroCard profile={data} />

        <div className="bank-tabs-row">
          <div className="bank-tabs">
            <button
              className={`b-tab ${activeTab === 'Bank Accounts' ? 'active' : ''}`}
              onClick={() => setActiveTab('Bank Accounts')}
            >
              <Landmark size={16} /> Bank Accounts
            </button>
            <button
              className={`b-tab ${activeTab === 'Settlement Preferences' ? 'active' : ''}`}
              onClick={() => setActiveTab('Settlement Preferences')}
            >
              <Settings size={16} /> Settlement Preferences
            </button>
            <button
              className={`b-tab ${activeTab === 'Transaction History' ? 'active' : ''}`}
              onClick={() => setActiveTab('Transaction History')}
            >
              <History size={16} /> Transaction History
            </button>
          </div>
          {activeTab === 'Bank Accounts' && (
            <button className="btn-add-bank" onClick={() => setShowAddModal(true)}>
              <Plus size={16} /> Add Bank Account
            </button>
          )}
        </div>

        <div className="bank-content-grid">
          <div className="bank-list-card">
            {activeTab === 'Bank Accounts' && (
              <>
                <div className="bl-header">
                  <h2>Bank Accounts</h2>
                  <p>Add and manage your bank accounts for receiving settlements, payouts and refunds.</p>
                </div>

                {!data?.bankAccounts || data.bankAccounts.length === 0 ? (
                  <div style={{ padding: '24px', textAlign: 'center', color: '#64748B', fontSize: '13px' }}>
                    No bank accounts linked yet. Click &ldquo;Add Bank Account&rdquo; to link an Indian bank account.
                  </div>
                ) : (
                  <div className="bank-items">
                    {(data?.bankAccounts || []).map((acc) => (
                      <div key={acc.id} className="bank-item">
                        <div className="bank-item-top">
                          <div className="b-left">
                            <div
                              className="bank-logo-box"
                              style={{ background: logoBg(acc.bankLogo), color: logoColor(acc.bankLogo) }}
                            >
                              <span style={{ fontWeight: 700, fontSize: '12px' }}>
                                {(acc.bankLogo || 'BANK').slice(0, 5)}
                              </span>
                            </div>
                            <div className="b-details">
                              <div className="b-title-row">
                                <h3>{acc.bankName}</h3>
                                {acc.isPrimary && <span className="badge-primary">Primary</span>}
                              </div>
                              <p className="b-holder">{acc.accountHolderName}</p>
                            </div>
                          </div>

                          <div className="b-middle">
                            <div className="b-badges">
                              {acc.status === 'Verified' ? (
                                <span className="badge-ver">
                                  <CheckCircle2 size={13} /> Verified
                                </span>
                              ) : (
                                <span className="badge-under-ver">
                                  <Clock size={13} /> {acc.status}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="b-meta-row">
                          <div className="b-meta-item">
                            <span className="b-meta-label">Account No</span>
                            <span className="b-meta-val">{acc.accountNumber}</span>
                          </div>
                          <div className="b-meta-item">
                            <span className="b-meta-label">IFSC Code</span>
                            <span className="b-meta-val">{acc.ifscCode}</span>
                          </div>
                          <div className="b-meta-item b-meta-date">
                            <span className="b-meta-label">Added On</span>
                            <span className="b-meta-val">{acc.addedOn}</span>
                          </div>
                        </div>

                        <div className="b-actions">
                          <button className="btn-b-action btn-view-details" onClick={() => setViewAccount(acc)}>
                            View Details
                          </button>
                          {!acc.isPrimary && (
                            <button
                              className="btn-b-action btn-set-primary"
                              onClick={() => void handleSetPrimary(acc.id)}
                            >
                              Set Primary
                            </button>
                          )}
                          <div className="b-more-menu-wrapper" style={{ position: 'relative' }}>
                            <button
                              type="button"
                              className="btn-b-more"
                              aria-label="More options"
                              onClick={() => setOpenMenuId(openMenuId === acc.id ? null : acc.id)}
                            >
                              <MoreVertical size={18} color="#64748B" />
                            </button>
                            {openMenuId === acc.id && (
                              <div className="b-dropdown-menu">
                                {!acc.isPrimary && (
                                  <button
                                    onClick={() => void handleSetPrimary(acc.id)}
                                    className="b-menu-item"
                                  >
                                    <Star size={13} color="#1A56DB" /> Set Primary
                                  </button>
                                )}
                                <button
                                  onClick={() => void handleRemoveAccount(acc.id)}
                                  className="b-menu-item danger"
                                >
                                  <Trash2 size={13} /> Remove Account
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}

            {activeTab === 'Settlement Preferences' && (
              <div className="bl-header">
                <h2>Settlement Preferences</h2>
                <p style={{ marginBottom: '16px' }}>{data?.settlementInfo}</p>
                {primaryAcc ? (
                  <div
                    style={{
                      padding: '16px',
                      borderRadius: '8px',
                      border: '1px solid #e2e8f0',
                      background: '#F8FAFC',
                      fontSize: '13px',
                    }}
                  >
                    <strong>Active Primary Settlement Account:</strong> {primaryAcc.bankName} ({primaryAcc.accountNumber}, IFSC: {primaryAcc.ifscCode})
                  </div>
                ) : (
                  <p style={{ color: '#64748B', fontSize: '13px' }}>No primary bank account selected yet.</p>
                )}
              </div>
            )}

            {activeTab === 'Transaction History' && (
              <div className="bl-header">
                <h2>Settlement Transaction History</h2>
                <p>Payouts and escrow settlements credited to your linked bank accounts appear in Transactions &amp; Reports.</p>
                <a
                  href="/transactions"
                  style={{ color: '#1A56DB', fontSize: '13px', fontWeight: 500, display: 'inline-block', marginTop: '12px' }}
                >
                  Open Transactions Ledger &rarr;
                </a>
              </div>
            )}
          </div>

          <div className="bank-right-sidebar">
            <div className="b-side-card">
              <div className="guide-header">
                <div className="info-icon-blue">i</div>
                <h3>Account Guidelines</h3>
              </div>
              <ul className="guide-list">
                {(data?.accountGuidelines || []).map((g) => (
                  <li key={g}>
                    <CheckCircle2 size={16} color="#10B981" className="chk-icon" /> {g}
                  </li>
                ))}
              </ul>
            </div>

            <div className="b-side-card">
              <div className="settle-box">
                <div className="sb-icon">
                  <Landmark size={24} />
                </div>
                <div className="sb-text">
                  <h3>Settlement Account</h3>
                  <p>{data?.settlementInfo || 'Your primary bank account will be used for settlements.'}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {showAddModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
          }}
        >
          <form
            onSubmit={handleAddAccount}
            style={{
              background: '#fff',
              borderRadius: '12px',
              padding: '24px',
              width: '440px',
              maxWidth: '90vw',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ margin: 0, fontSize: '16px', color: '#0F172A' }}>Add Bank Account</h3>
              <button type="button" onClick={() => setShowAddModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={18} color="#64748B" />
              </button>
            </div>
            <div style={{ display: 'grid', gap: '12px' }}>
              <div>
                <input
                  placeholder="Bank Name (e.g. HDFC Bank)"
                  value={form.bankName}
                  onChange={(e) => {
                    const val = e.target.value.replace(/[^A-Za-z\s]/g, '');
                    setForm({ ...form, bankName: val });
                    if (formErrors.bankName) setFormErrors({ ...formErrors, bankName: '' });
                  }}
                  style={{ width: '100%', boxSizing: 'border-box', padding: '8px 10px', border: `1px solid ${formErrors.bankName ? '#EF4444' : '#cbd5e1'}`, borderRadius: '6px', fontSize: '13px' }}
                />
                {formErrors.bankName && <span style={{ color: '#DC2626', fontSize: '11px', marginTop: '3px', display: 'block' }}>{formErrors.bankName}</span>}
              </div>
              <div>
                <input
                  placeholder="Account Holder Name"
                  value={form.accountHolderName}
                  onChange={(e) => {
                    const val = e.target.value.replace(/[^A-Za-z\s]/g, '');
                    setForm({ ...form, accountHolderName: val });
                    if (formErrors.accountHolderName) setFormErrors({ ...formErrors, accountHolderName: '' });
                  }}
                  style={{ width: '100%', boxSizing: 'border-box', padding: '8px 10px', border: `1px solid ${formErrors.accountHolderName ? '#EF4444' : '#cbd5e1'}`, borderRadius: '6px', fontSize: '13px' }}
                />
                {formErrors.accountHolderName && <span style={{ color: '#DC2626', fontSize: '11px', marginTop: '3px', display: 'block' }}>{formErrors.accountHolderName}</span>}
              </div>
              <div>
                <input
                  placeholder="Account Number (9-18 digits)"
                  value={form.accountNumber}
                  maxLength={18}
                  inputMode="numeric"
                  onChange={(e) => {
                    const val = e.target.value.replace(/\D/g, '');
                    setForm({ ...form, accountNumber: val });
                    if (formErrors.accountNumber) setFormErrors({ ...formErrors, accountNumber: '' });
                  }}
                  style={{ width: '100%', boxSizing: 'border-box', padding: '8px 10px', border: `1px solid ${formErrors.accountNumber ? '#EF4444' : '#cbd5e1'}`, borderRadius: '6px', fontSize: '13px' }}
                />
                {formErrors.accountNumber && <span style={{ color: '#DC2626', fontSize: '11px', marginTop: '3px', display: 'block' }}>{formErrors.accountNumber}</span>}
              </div>
              <div>
                <input
                  placeholder="IFSC Code (e.g. HDFC0001234)"
                  value={form.ifscCode}
                  maxLength={11}
                  onChange={(e) => {
                    const val = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
                    setForm({ ...form, ifscCode: val });
                    if (formErrors.ifscCode) setFormErrors({ ...formErrors, ifscCode: '' });
                  }}
                  style={{ width: '100%', boxSizing: 'border-box', padding: '8px 10px', border: `1px solid ${formErrors.ifscCode ? '#EF4444' : '#cbd5e1'}`, borderRadius: '6px', fontSize: '13px' }}
                />
                {formErrors.ifscCode && <span style={{ color: '#DC2626', fontSize: '11px', marginTop: '3px', display: 'block' }}>{formErrors.ifscCode}</span>}
              </div>
              <div>
                <input
                  placeholder="Branch Name"
                  value={form.branchName}
                  onChange={(e) => {
                    const val = e.target.value.replace(/[^A-Za-z\s]/g, '');
                    setForm({ ...form, branchName: val });
                    if (formErrors.branchName) setFormErrors({ ...formErrors, branchName: '' });
                  }}
                  style={{ width: '100%', boxSizing: 'border-box', padding: '8px 10px', border: `1px solid ${formErrors.branchName ? '#EF4444' : '#cbd5e1'}`, borderRadius: '6px', fontSize: '13px' }}
                />
                {formErrors.branchName && <span style={{ color: '#DC2626', fontSize: '11px', marginTop: '3px', display: 'block' }}>{formErrors.branchName}</span>}
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', color: '#475569', marginBottom: '4px', fontWeight: 500 }}>
                  Upload Bank Book / Cancelled Cheque (PDF, JPG, PNG - Max 5 MB) *
                </label>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={(e) => {
                    const file = e.target.files?.[0] || null;
                    setBankBookFile(file);
                    if (formErrors.bankBookFile) setFormErrors({ ...formErrors, bankBookFile: '' });
                  }}
                  style={{ width: '100%', fontSize: '12.5px' }}
                />
                {bankBookFile && (
                  <span style={{ color: '#059669', fontSize: '11px', marginTop: '3px', display: 'block' }}>
                    Selected: {bankBookFile.name}
                  </span>
                )}
                {formErrors.bankBookFile && <span style={{ color: '#DC2626', fontSize: '11px', marginTop: '3px', display: 'block' }}>{formErrors.bankBookFile}</span>}
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#334155' }}>
                <input
                  type="checkbox"
                  checked={form.setAsPrimary}
                  onChange={(e) => setForm({ ...form, setAsPrimary: e.target.checked })}
                />
                Set as primary settlement account
              </label>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '18px' }}>
              <button type="button" className="btn-b-action" onClick={() => setShowAddModal(false)}>
                Cancel
              </button>
              <button type="submit" className="btn-add-bank" disabled={submitting}>
                {submitting ? 'Adding...' : 'Save Bank Account'}
              </button>
            </div>
          </form>
        </div>
      )}

      {viewAccount && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
          }}
        >
          <div
            style={{
              background: '#fff',
              borderRadius: '12px',
              padding: '24px',
              width: '400px',
              maxWidth: '90vw',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <h3 style={{ margin: 0, fontSize: '16px', color: '#0F172A' }}>{viewAccount.bankName}</h3>
              <button onClick={() => setViewAccount(null)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={18} color="#64748B" />
              </button>
            </div>
            <div style={{ display: 'grid', gap: '8px', fontSize: '13px', color: '#475569' }}>
              <div><strong>Holder Name:</strong> {viewAccount.accountHolderName}</div>
              <div><strong>Account Number:</strong> {viewAccount.accountNumber}</div>
              <div><strong>IFSC Code:</strong> {viewAccount.ifscCode}</div>
              <div><strong>Status:</strong> {viewAccount.status}</div>
              <div><strong>Primary:</strong> {viewAccount.isPrimary ? 'Yes' : 'No'}</div>
              <div><strong>Added On:</strong> {viewAccount.addedOn}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BankAccounts;
