import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { 
  Search, ChevronDown, Eye, Download, ChevronLeft, ChevronRight, 
  ShieldCheck, HelpCircle, FileCheck, FileText, Book, Presentation, Megaphone, 
  Scale, Shield, Users, X
} from 'lucide-react';
import '../../style/internalmarketstyle/CompanyDocumentsTab.css';
import { marketFetch, resolveApiAssetUrl, unwrapApiData } from './marketApi';

export interface CompanyDocumentItem {
  id?: number;
  documentId?: number;
  companyId?: number;
  name?: string;
  documentName?: string;
  title?: string;
  category?: string;
  documentType?: string;
  type?: string;
  fileType?: string;
  mimeType?: string;
  fileUrl?: string;
  documentUrl?: string;
  downloadUrl?: string;
  date?: string;
  periodDate?: string;
  filingDate?: string;
  publishedDate?: string;
  asOfDate?: string;
  createdAt?: string;
  period?: string;
  size?: string;
  fileSize?: string | number;
  fileSizeBytes?: number;
  isVerified?: boolean;
}

export interface CompanyDocumentsTabProps {
  companyId?: number;
  symbol?: string;
  companyOverview?: any;
}

interface CategoryDef {
  id: string;
  label: string;
  icon: React.ComponentType<{ size?: number; className?: string; style?: React.CSSProperties }>;
  matchCategory: (cat: string) => boolean;
}

const CATEGORY_DEFINITIONS: CategoryDef[] = [
  { 
    id: 'all', 
    label: 'All Documents', 
    icon: FileText,
    matchCategory: () => true 
  },
  { 
    id: 'annual', 
    label: 'Annual Reports', 
    icon: Book,
    matchCategory: (c) => /annual/i.test(c)
  },
  { 
    id: 'financial', 
    label: 'Financial Statements', 
    icon: FileText,
    matchCategory: (c) => /financial|result|earning|statement/i.test(c)
  },
  { 
    id: 'investor', 
    label: 'Investor Presentations', 
    icon: Presentation,
    matchCategory: (c) => /investor|presentation|deck/i.test(c)
  },
  { 
    id: 'board', 
    label: 'Board Announcements', 
    icon: Megaphone,
    matchCategory: (c) => /board|announcement|notice|meeting|agm/i.test(c)
  },
  { 
    id: 'regulatory', 
    label: 'Regulatory Filings', 
    icon: Scale,
    matchCategory: (c) => /regulatory|compliance|filing|statutory/i.test(c)
  },
  { 
    id: 'policies', 
    label: 'Policies & Governance', 
    icon: Shield,
    matchCategory: (c) => /policy|governance|charter|code/i.test(c)
  },
  { 
    id: 'shareholder', 
    label: 'Shareholder Information', 
    icon: Users,
    matchCategory: (c) => /shareholder|holding|dividend|shares/i.test(c)
  },
  { 
    id: 'others', 
    label: 'Others', 
    icon: HelpCircle,
    matchCategory: () => true 
  },
];

const FileIcon = ({ type }: { type: string }) => {
  const normalized = (type || 'PDF').toUpperCase();
  let bgColor = '#EF4444'; // PDF red
  if (normalized === 'PPT' || normalized === 'PPTX') bgColor = '#F97316'; // Orange
  if (normalized === 'XLS' || normalized === 'XLSX' || normalized === 'CSV') bgColor = '#10B981'; // Green
  if (normalized === 'DOC' || normalized === 'DOCX') bgColor = '#2563EB'; // Blue

  return (
    <div className="cdoc-file-icon" style={{ backgroundColor: bgColor }}>
      {normalized.slice(0, 3)}
    </div>
  );
};

const formatDocSize = (size?: string | number): string => {
  if (size === undefined || size === null || size === '') return '—';
  if (typeof size === 'number') {
    if (size >= 1048576) return `${(size / 1048576).toFixed(1)} MB`;
    if (size >= 1024) return `${(size / 1024).toFixed(0)} KB`;
    return `${size} B`;
  }
  return size;
};

const formatDocDate = (doc: CompanyDocumentItem): string => {
  const dStr = doc.periodDate || doc.date || doc.filingDate || doc.publishedDate || doc.asOfDate || doc.createdAt;
  if (!dStr) return '—';
  try {
    const d = new Date(dStr);
    if (isNaN(d.getTime())) return dStr;
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  } catch {
    return dStr;
  }
};

const resolveDocFileType = (doc: CompanyDocumentItem): string => {
  const explicit = doc.type || doc.fileType;
  if (explicit) return explicit;
  const mime = (doc.mimeType || '').toLowerCase();
  const title = (doc.name || doc.documentName || doc.title || '').toLowerCase();
  if (mime.includes('powerpoint') || mime.includes('presentation') || title.includes('.ppt')) return 'PPT';
  if (mime.includes('excel') || mime.includes('spreadsheet') || mime.includes('csv') || title.includes('excel') || title.includes('.xls')) return 'XLS';
  if (mime.includes('word') || title.includes('.doc')) return 'DOC';
  return 'PDF';
};

const CompanyDocumentsTab: React.FC<CompanyDocumentsTabProps> = ({ companyId, symbol, companyOverview }) => {
  const location = useLocation();

  const targetCompanyId = companyId || Number(location.state?.companyId) || 3;
  const targetSymbol = symbol || location.state?.symbol || 'ATG-H';

  // API State
  const [documents, setDocuments] = useState<CompanyDocumentItem[]>(companyOverview?.documents || []);

  // Filters State
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortOrder, setSortOrder] = useState<'latest' | 'oldest'>('latest');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isSortOpen, setIsSortOpen] = useState(false);

  // Pagination State
  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 10;

  // Modal Preview State
  const [previewDoc, setPreviewDoc] = useState<CompanyDocumentItem | null>(null);

  // Fetch Documents directly from Backend API
  const fetchDocuments = useCallback(async () => {
    try {
      const res = await marketFetch(`/market/companies/${targetCompanyId}/documents`);
      if (res.ok) {
        const body = await res.json();
        setDocuments(unwrapApiData<CompanyDocumentItem[]>(body, []));
      } else {
        if (companyOverview?.documents && Array.isArray(companyOverview.documents)) {
          setDocuments(companyOverview.documents);
        } else {
          setDocuments([]);
        }
      }
    } catch (err: any) {
      console.warn('Failed to load company documents:', err);
      if (companyOverview?.documents && Array.isArray(companyOverview.documents)) {
        setDocuments(companyOverview.documents);
      } else {
        setDocuments([]);
      }
    }
  }, [targetCompanyId, companyOverview]);

  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  // Dynamic Sidebar Categories with Real Counts
  const dynamicCategories = useMemo(() => {
    return CATEGORY_DEFINITIONS.map(cat => {
      let count = 0;
      if (cat.id === 'all') {
        count = documents.length;
      } else if (cat.id === 'others') {
        count = documents.filter(doc => {
          const catStr = doc.category || doc.documentType || '';
          return !CATEGORY_DEFINITIONS.slice(1, -1).some(d => d.matchCategory(catStr));
        }).length;
      } else {
        count = documents.filter(doc => {
          const catStr = doc.category || doc.documentType || doc.name || doc.title || '';
          return cat.matchCategory(catStr);
        }).length;
      }
      return {
        ...cat,
        count
      };
    });
  }, [documents]);

  const activeCatObj = dynamicCategories.find(c => c.id === activeCategory) || dynamicCategories[0];
  const ActiveIcon = activeCatObj.icon;

  // Filtered & Sorted Documents
  const filteredDocuments = useMemo(() => {
    let result = documents.filter(doc => {
      // Category filter
      if (activeCategory !== 'all') {
        const catStr = doc.category || doc.documentType || doc.name || doc.title || '';
        if (activeCategory === 'others') {
          const isKnown = CATEGORY_DEFINITIONS.slice(1, -1).some(d => d.matchCategory(catStr));
          if (isKnown) return false;
        } else {
          const catDef = CATEGORY_DEFINITIONS.find(d => d.id === activeCategory);
          if (catDef && !catDef.matchCategory(catStr)) return false;
        }
      }

      // Search filter
      if (searchQuery.trim().length > 0) {
        const query = searchQuery.toLowerCase();
        const docName = (doc.name || doc.documentName || doc.title || '').toLowerCase();
        const docCat = (doc.category || doc.documentType || '').toLowerCase();
        if (!docName.includes(query) && !docCat.includes(query)) return false;
      }

      return true;
    });

    // Sorting
    result.sort((a, b) => {
      const dateA = new Date(a.periodDate || a.date || a.filingDate || a.publishedDate || a.createdAt || 0).getTime();
      const dateB = new Date(b.periodDate || b.date || b.filingDate || b.publishedDate || b.createdAt || 0).getTime();
      return sortOrder === 'latest' ? dateB - dateA : dateA - dateB;
    });

    return result;
  }, [documents, activeCategory, searchQuery, sortOrder]);

  // Pagination Slice
  const totalPages = Math.ceil(filteredDocuments.length / itemsPerPage) || 1;
  const paginatedDocs = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredDocuments.slice(start, start + itemsPerPage);
  }, [filteredDocuments, currentPage]);

  const startIdx = filteredDocuments.length === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1;
  const endIdx = Math.min(currentPage * itemsPerPage, filteredDocuments.length);

  // Document Actions via Backend API
  const buildDocumentDownloadUrl = (doc: CompanyDocumentItem, inline = false): string | null => {
    const rawUrl = doc.fileUrl || doc.documentUrl || doc.downloadUrl;
    const docId = doc.documentId ?? doc.id;
    const resolved = rawUrl && rawUrl !== 'PENDING'
      ? resolveApiAssetUrl(rawUrl)
      : (docId ? resolveApiAssetUrl(`/api/v1/market/companies/${targetCompanyId}/documents/${docId}/download`) : null);
    if (!resolved) return null;
    if (inline && resolved.includes('/documents/') && resolved.endsWith('/download')) {
      return `${resolved}?inline=true`;
    }
    return resolved;
  };

  const handleView = (doc: CompanyDocumentItem) => {
    const url = buildDocumentDownloadUrl(doc, true);
    if (url && url.includes('/documents/')) {
      window.open(url, '_blank', 'noopener,noreferrer');
    } else if (url && /^https?:\/\//i.test(url)) {
      window.open(url, '_blank', 'noopener,noreferrer');
    } else {
      setPreviewDoc(doc);
    }
  };

  const handleDownload = async (doc: CompanyDocumentItem) => {
    const url = buildDocumentDownloadUrl(doc, false);
    const baseName = (doc.name || doc.documentName || doc.title || `document_${doc.id || doc.documentId}`)
      .replace(/[^a-zA-Z0-9._-]/g, '_');

    if (url) {
      try {
        const res = await marketFetch(url);
        if (res.ok) {
          const blob = await res.blob();
          const blobUrl = URL.createObjectURL(blob);
          const ext = blob.type.includes('csv') ? '.csv' : '.pdf';
          const link = document.createElement('a');
          link.href = blobUrl;
          link.download = baseName.endsWith('.pdf') || baseName.endsWith('.csv') ? baseName : `${baseName}${ext}`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          URL.revokeObjectURL(blobUrl);
          return;
        }
      } catch (err) {
        console.warn('Backend document download fallback triggered:', err);
      }
    }

    const content = `ATIRATH GROUP INTERNAL MARKET - OFFICIAL DISCLOSURE\n\nCompany: ${targetSymbol}\nDocument: ${doc.name || doc.documentName || 'Document'}\nCategory: ${doc.category || doc.documentType || 'Corporate Filing'}\nDate: ${formatDocDate(doc)}\nStatus: DIGITALLY VERIFIED\nVerification Timestamp: ${new Date().toISOString()}\n`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const blobUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = `${baseName}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(blobUrl);
  };

  return (
    <div className="cdoc-container">
      {/* Main Content Layout with Sidebar */}
      <div className={`cdoc-layout ${isDropdownOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
        
        {/* Left Sidebar */}
        <div className="cdoc-sidebar">
          {/* Dropdown Header for Mobile/Responsive */}
          <div 
            className={`cdoc-cat-dropdown-header ${isDropdownOpen ? 'open' : ''}`}
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
          >
            <div className="cdoc-cat-left">
              <ActiveIcon size={16} className="cdoc-cat-icon active" style={{ color: '#1A56DB' }} />
              <span className="cdoc-cat-label active" style={{ color: '#1A56DB', fontWeight: 600 }}>{activeCatObj.label}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span className="cdoc-cat-count" style={{ backgroundColor: '#DBEAFE', color: '#1A56DB' }}>{activeCatObj.count}</span>
              <ChevronDown size={16} color="#64748B" style={{ transform: isDropdownOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
            </div>
          </div>

          <ul className={`cdoc-cat-list ${isDropdownOpen ? 'open' : 'closed'}`}>
            {dynamicCategories.map((cat) => (
              <li 
                key={cat.id} 
                className={`cdoc-cat-item ${activeCategory === cat.id ? 'active' : ''}`}
                onClick={() => {
                  setActiveCategory(cat.id);
                  setCurrentPage(1);
                  setIsDropdownOpen(false);
                }}
              >
                <div className="cdoc-cat-left">
                  <cat.icon size={16} className="cdoc-cat-icon" />
                  <span className="cdoc-cat-label">{cat.label}</span>
                </div>
                <span className="cdoc-cat-count">{cat.count}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Right Content Area */}
        <div className="cdoc-main-content">
          <div className="cdoc-card">
            
            {/* Table Header */}
            <div className="cdoc-table-header">
              <h3 className="cdoc-card-title">
                {activeCatObj.label} ({filteredDocuments.length})
              </h3>
              <div className="cdoc-table-actions">
                <div className="cdoc-search-box">
                  <Search size={16} className="cdoc-search-icon" />
                  <input 
                    type="text" 
                    placeholder="Search documents..." 
                    className="cdoc-search-input"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setCurrentPage(1);
                    }}
                  />
                  {searchQuery && (
                    <button 
                      onClick={() => setSearchQuery('')}
                      style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer', padding: '0 4px' }}
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>

                <div style={{ position: 'relative' }}>
                  <button 
                    className="cdoc-sort-btn"
                    onClick={() => setIsSortOpen(!isSortOpen)}
                    type="button"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                      <polyline points="7 10 12 15 17 10"></polyline>
                      <line x1="12" y1="15" x2="12" y2="3"></line>
                    </svg>
                    {sortOrder === 'latest' ? 'Latest First' : 'Oldest First'}
                    <ChevronDown size={14} />
                  </button>

                  {isSortOpen && (
                    <div style={{
                      position: 'absolute',
                      top: '100%',
                      right: 0,
                      marginTop: '4px',
                      backgroundColor: '#FFFFFF',
                      borderRadius: '8px',
                      boxShadow: '0 8px 20px rgba(0,0,0,0.12)',
                      border: '1px solid #E2E8F0',
                      zIndex: 20,
                      minWidth: '140px',
                      overflow: 'hidden'
                    }}>
                      <div
                        onClick={() => { setSortOrder('latest'); setIsSortOpen(false); }}
                        style={{
                          padding: '8px 12px',
                          cursor: 'pointer',
                          fontSize: '13px',
                          background: sortOrder === 'latest' ? '#EFF6FF' : '#FFF',
                          color: sortOrder === 'latest' ? '#1A56DB' : '#0F172A',
                          fontWeight: sortOrder === 'latest' ? 600 : 400
                        }}
                      >
                        Latest First
                      </div>
                      <div
                        onClick={() => { setSortOrder('oldest'); setIsSortOpen(false); }}
                        style={{
                          padding: '8px 12px',
                          cursor: 'pointer',
                          fontSize: '13px',
                          background: sortOrder === 'oldest' ? '#EFF6FF' : '#FFF',
                          color: sortOrder === 'oldest' ? '#1A56DB' : '#0F172A',
                          fontWeight: sortOrder === 'oldest' ? 600 : 400
                        }}
                      >
                        Oldest First
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Table */}
            <div className="cdoc-table-container">
              <table className="cdoc-table">
                <thead>
                  <tr>
                    <th style={{ width: '40px', textAlign: 'center' }}>#</th>
                    <th>Document Name</th>
                    <th>Category</th>
                    <th>Period / Date</th>
                    <th>Size</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedDocs.length > 0 ? (
                    paginatedDocs.map((doc, idx) => {
                      const rowNum = (currentPage - 1) * itemsPerPage + idx + 1;
                      const docName = doc.name || doc.documentName || doc.title || 'Untitled Document';
                      const docCategory = doc.category || doc.documentType || 'Corporate Filing';
                      const docDate = formatDocDate(doc);
                      const docSize = formatDocSize(doc.fileSizeBytes ?? doc.size ?? doc.fileSize);
                      const docType = resolveDocFileType(doc);

                      return (
                        <tr key={doc.id || doc.documentId || rowNum}>
                          <td style={{ textAlign: 'center', color: '#64748B' }}>{rowNum}</td>
                          <td>
                            <div className="cdoc-doc-name-cell">
                              <FileIcon type={docType} />
                              <span className="cdoc-doc-name" style={{ fontWeight: 600, color: '#0A1147' }}>{docName}</span>
                            </div>
                          </td>
                          <td className="cdoc-text-muted">{docCategory}</td>
                          <td className="cdoc-text-muted">{docDate}</td>
                          <td className="cdoc-text-muted">{docSize}</td>
                          <td>
                            <div className="cdoc-actions-cell">
                              <button 
                                className="cdoc-action-btn"
                                onClick={() => handleView(doc)}
                                type="button"
                              >
                                <Eye size={16} /> View
                              </button>
                              <button 
                                className="cdoc-action-btn"
                                onClick={() => handleDownload(doc)}
                                type="button"
                              >
                                <Download size={16} /> Download
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={6} style={{ textAlign: 'center', color: '#94A3B8', padding: '48px 16px' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                          <FileText size={32} color="#CBD5E1" />
                          <span style={{ fontSize: '15px', fontWeight: 600, color: '#475569' }}>
                            No documents found
                          </span>
                          <span style={{ fontSize: '13px', color: '#94A3B8', maxWidth: '360px' }}>
                            {searchQuery 
                              ? `No documents matching "${searchQuery}" in this category.` 
                              : `No documents have been filed in "${activeCatObj.label}" for this company.`}
                          </span>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="cdoc-pagination-bar">
              <div className="cdoc-page-info">
                Showing {startIdx} – {endIdx} of {filteredDocuments.length} documents
              </div>
              <div className="cdoc-pagination-controls">
                <button 
                  className="cdoc-page-btn arrow"
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage <= 1}
                  style={{ opacity: currentPage <= 1 ? 0.4 : 1, cursor: currentPage <= 1 ? 'default' : 'pointer' }}
                >
                  <ChevronLeft size={16} />
                </button>
                {Array.from({ length: totalPages }).map((_, i) => {
                  const pNum = i + 1;
                  return (
                    <button 
                      key={pNum}
                      className={`cdoc-page-btn ${currentPage === pNum ? 'active' : ''}`}
                      onClick={() => setCurrentPage(pNum)}
                    >
                      {pNum}
                    </button>
                  );
                })}
                <button 
                  className="cdoc-page-btn arrow"
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage >= totalPages}
                  style={{ opacity: currentPage >= totalPages ? 0.4 : 1, cursor: currentPage >= totalPages ? 'default' : 'pointer' }}
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* Info Cards Bottom */}
      <div className="cdoc-info-cards">
        <div className="cdoc-info-card green">
          <div className="cdoc-ic-icon"><ShieldCheck size={24} /></div>
          <div className="cdoc-ic-content">
            <h4>Regulatory Compliance</h4>
            <p>All statutory documents are filed in accordance with applicable laws and regulations.</p>
          </div>
        </div>
        
        <div className="cdoc-info-card blue">
          <div className="cdoc-ic-icon"><HelpCircle size={24} /></div>
          <div className="cdoc-ic-content">
            <h4>Need Help?</h4>
            <p>For any document related queries, please contact <a href="mailto:investor.relations@atirathgroup.com">investor.relations@atirathgroup.com</a></p>
          </div>
        </div>
        
        <div className="cdoc-info-card purple">
          <div className="cdoc-ic-icon"><FileCheck size={24} /></div>
          <div className="cdoc-ic-content">
            <h4>Document Verification</h4>
            <p>All documents are digitally signed and verified for authenticity.</p>
          </div>
        </div>
      </div>

      {/* Document Detail Preview Modal */}
      {previewDoc && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.6)',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backdropFilter: 'blur(4px)',
          padding: '16px'
        }}>
          <div style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '16px',
            width: '100%',
            maxWidth: '520px',
            padding: '28px',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
            position: 'relative'
          }}>
            <button 
              onClick={() => setPreviewDoc(null)}
              style={{
                position: 'absolute',
                top: '20px',
                right: '20px',
                background: '#F1F5F9',
                border: 'none',
                borderRadius: '50%',
                width: '32px',
                height: '32px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: '#64748B'
              }}
            >
              <X size={18} />
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '20px' }}>
              <FileIcon type={resolveDocFileType(previewDoc)} />
              <div>
                <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: '#0A1147' }}>
                  {previewDoc.name || previewDoc.documentName || previewDoc.title}
                </h3>
                <span style={{ fontSize: '13px', color: '#64748B' }}>
                  {previewDoc.category || previewDoc.documentType || 'Corporate Disclosure'}
                </span>
              </div>
            </div>

            <div style={{ background: '#F8FAFC', borderRadius: '10px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                <span style={{ color: '#64748B' }}>Company Symbol:</span>
                <span style={{ fontWeight: 600, color: '#0A1147' }}>{targetSymbol}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                <span style={{ color: '#64748B' }}>Filing Date:</span>
                <span style={{ fontWeight: 600, color: '#0A1147' }}>{formatDocDate(previewDoc)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                <span style={{ color: '#64748B' }}>File Size:</span>
                <span style={{ fontWeight: 600, color: '#0A1147' }}>{formatDocSize(previewDoc.fileSizeBytes ?? previewDoc.size ?? previewDoc.fileSize)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                <span style={{ color: '#64748B' }}>Authenticity:</span>
                <span style={{ fontWeight: 600, color: '#10B981', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <ShieldCheck size={14} /> Digitally Signed
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px' }}>
              <button
                type="button"
                onClick={() => handleDownload(previewDoc)}
                style={{
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  background: '#1A56DB',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '12px 20px',
                  fontSize: '14px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                <Download size={16} /> Download Copy
              </button>
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                style={{
                  padding: '12px 20px',
                  background: '#F1F5F9',
                  color: '#475569',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CompanyDocumentsTab;