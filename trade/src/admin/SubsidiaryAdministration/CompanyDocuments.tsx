import React, { useState, useEffect } from 'react';
import { 
  Upload, 
  ChevronDown, 
  Search, 
  Filter, 
  MoreVertical, 
  X, 
  ArrowUp, 
  FileText, 
  ShieldCheck, 
  AlertCircle, 
  Folder,
  PieChart as PieChartIcon, 
  BarChart2, 
  Download, 
  Eye,
  File
} from 'lucide-react';
import Header from '../../components/Header';
import { adminSubsidiaryApi } from '../adminApi';
import '../../adminstyle/subsidarystyle/CompanyDocuments.css';

interface DocumentItem {
  id: number;
  name: string;
  category: 'Statutory' | 'Regulatory' | 'Corporate' | 'Financial' | 'Others';
  documentType: string;
  fileFormat: 'PDF' | 'DOCX';
  uploadedOn: string;
  expiryDate: string;
  status: 'Verified' | 'Active' | 'Expiring Soon' | 'Expired';
  fileName: string;
  fileSize: string;
  uploadedTime: string;
  uploadedBy: string;
  documentNumber: string;
  issuedBy: string;
  description: string;
}

const CompanyDocuments: React.FC = () => {
  const [selectedSubsidiary, setSelectedSubsidiary] = useState('Atirath Holdings');
  const [activeTab, setActiveTab] = useState<'All Documents' | 'Statutory' | 'Regulatory' | 'Corporate' | 'Financial' | 'Others'>('All Documents');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDocId, setSelectedDocId] = useState<number>(1);
  const [isDetailsOpen, setIsDetailsOpen] = useState(true);
  const [activeDetailsTab, setActiveDetailsTab] = useState<'Details' | 'Version History' | 'Access Control' | 'Activity'>('Details');
  const [selectedRowIds, setSelectedRowIds] = useState<number[]>([]);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  // New Document Modal State
  const [newDocName, setNewDocName] = useState('');
  const [newCategory, setNewCategory] = useState<DocumentItem['category']>('Statutory');
  const [newDocType, setNewDocType] = useState('Incorporation');
  const [newFileFormat, setNewFileFormat] = useState<'PDF' | 'DOCX'>('PDF');
  const [newDocNumber, setNewDocNumber] = useState('');
  const [newIssuedBy, setNewIssuedBy] = useState('');
  const [newDescription, setNewDescription] = useState('');

  const mapDoc = (d: any): DocumentItem => ({
    id: d.number || Number(d.id) || 1,
    name: d.documentName || d.name || '',
    category: (d.category || 'Statutory') as any,
    documentType: d.documentType || 'General',
    fileFormat: (d.fileType || d.fileFormat || 'PDF') as any,
    uploadedOn: d.uploadedOn || '01 Jan 2026',
    expiryDate: d.expiryDate || '-',
    status: (d.status || 'Verified') as any,
    fileName: d.fileName || `${(d.documentName || d.name || 'document').replace(/\s+/g, '_')}.pdf`,
    fileSize: d.fileSize || '1.5 MB',
    uploadedTime: d.uploadedTime || '01 Jan 2026, 10:00 AM',
    uploadedBy: d.uploadedBy || 'Admin User',
    documentNumber: d.documentNumber || `DOC-${String(d.number || d.id || 1).padStart(4, '0')}`,
    issuedBy: d.issuedBy || 'Ministry of Corporate Affairs',
    description: d.description || 'Corporate filing document.'
  });

  const [documentsList, setDocumentsList] = useState<DocumentItem[]>([]);

  useEffect(() => {
    let isMounted = true;
    adminSubsidiaryApi.getCompanyDocuments(selectedSubsidiary).then((data: any) => {
      if (isMounted && data?.documents) {
        setDocumentsList(data.documents.map(mapDoc));
      }
    });
    return () => { isMounted = false; };
  }, [selectedSubsidiary]);

  const [initialDocsDummy] = useState<DocumentItem[]>([
    {
      id: 1,
      name: 'Certificate of Incorporation',
      category: 'Statutory',
      documentType: 'Incorporation',
      fileFormat: 'PDF',
      uploadedOn: '15 Jan 2024',
      expiryDate: '-',
      status: 'Verified',
      fileName: 'COI_Atirath_Holdings.pdf',
      fileSize: '1.2 MB',
      uploadedTime: '15 Jan 2024, 10:30 AM',
      uploadedBy: 'Admin User',
      documentNumber: 'CIN: U40100TG2024PLC123456',
      issuedBy: 'Ministry of Corporate Affairs',
      description: 'Certificate of Incorporation for Atirath Holdings India Limited.'
    },
    {
      id: 2,
      name: 'Memorandum of Association',
      category: 'Statutory',
      documentType: 'Governing Document',
      fileFormat: 'PDF',
      uploadedOn: '15 Jan 2024',
      expiryDate: '-',
      status: 'Verified',
      fileName: 'MOA_Atirath_Holdings.pdf',
      fileSize: '3.4 MB',
      uploadedTime: '15 Jan 2024, 11:15 AM',
      uploadedBy: 'Admin User',
      documentNumber: 'REF: MOA-2024-ATH',
      issuedBy: 'Registrar of Companies',
      description: 'Memorandum of Association defining company constitution and objectives.'
    },
    {
      id: 3,
      name: 'Articles of Association',
      category: 'Statutory',
      documentType: 'Governing Document',
      fileFormat: 'PDF',
      uploadedOn: '15 Jan 2024',
      expiryDate: '-',
      status: 'Verified',
      fileName: 'AOA_Atirath_Holdings.pdf',
      fileSize: '2.8 MB',
      uploadedTime: '15 Jan 2024, 11:45 AM',
      uploadedBy: 'Admin User',
      documentNumber: 'REF: AOA-2024-ATH',
      issuedBy: 'Registrar of Companies',
      description: 'Articles of Association regulating internal company management.'
    },
    {
      id: 4,
      name: 'PAN Card',
      category: 'Statutory',
      documentType: 'Tax Document',
      fileFormat: 'PDF',
      uploadedOn: '16 Jan 2024',
      expiryDate: '-',
      status: 'Verified',
      fileName: 'PAN_Atirath_Holdings.pdf',
      fileSize: '0.8 MB',
      uploadedTime: '16 Jan 2024, 09:20 AM',
      uploadedBy: 'Admin User',
      documentNumber: 'AABCA1234F',
      issuedBy: 'Income Tax Department of India',
      description: 'Permanent Account Number card for corporate taxation identity.'
    },
    {
      id: 5,
      name: 'GST Registration Certificate',
      category: 'Statutory',
      documentType: 'Tax Document',
      fileFormat: 'PDF',
      uploadedOn: '16 Jan 2024',
      expiryDate: '30 Jun 2027',
      status: 'Verified',
      fileName: 'GST_Certificate_ATH.pdf',
      fileSize: '1.1 MB',
      uploadedTime: '16 Jan 2024, 10:10 AM',
      uploadedBy: 'Admin User',
      documentNumber: '36AABCA1234F1Z5',
      issuedBy: 'Goods and Services Tax Network',
      description: 'Goods and Services Tax identification certificate.'
    },
    {
      id: 6,
      name: 'Board Resolution - ES Issue',
      category: 'Corporate',
      documentType: 'Board Resolution',
      fileFormat: 'PDF',
      uploadedOn: '05 Mar 2025',
      expiryDate: '-',
      status: 'Active',
      fileName: 'BR_ES_Issuance_Mar2025.pdf',
      fileSize: '1.5 MB',
      uploadedTime: '05 Mar 2025, 02:40 PM',
      uploadedBy: 'Company Secretary',
      documentNumber: 'BR-2025-03-01',
      issuedBy: 'Board of Directors',
      description: 'Resolution approving allotment of equity shares to new investors.'
    },
    {
      id: 7,
      name: 'Shareholder Agreement',
      category: 'Corporate',
      documentType: 'Agreement',
      fileFormat: 'DOCX',
      uploadedOn: '10 Feb 2025',
      expiryDate: '-',
      status: 'Active',
      fileName: 'SHA_Series_A_Atirath.docx',
      fileSize: '4.2 MB',
      uploadedTime: '10 Feb 2025, 04:15 PM',
      uploadedBy: 'Director - Legal',
      documentNumber: 'AGR-2025-SHA-01',
      issuedBy: 'Legal Department',
      description: 'Comprehensive agreement governing shareholder rights and restrictions.'
    },
    {
      id: 8,
      name: 'Latest Audited Financials (FY 24-25)',
      category: 'Financial',
      documentType: 'Financial Statement',
      fileFormat: 'PDF',
      uploadedOn: '30 Sep 2025',
      expiryDate: '-',
      status: 'Verified',
      fileName: 'Audited_Financials_FY24-25.pdf',
      fileSize: '5.6 MB',
      uploadedTime: '30 Sep 2025, 06:00 PM',
      uploadedBy: 'Director - Finance',
      documentNumber: 'AUD-FY24-25-ATH',
      issuedBy: 'Statutory Auditors',
      description: 'Balance sheet, profit & loss statement and cash flow audit reports.'
    },
    {
      id: 9,
      name: 'ISO 9001 Certificate',
      category: 'Regulatory',
      documentType: 'Certification',
      fileFormat: 'PDF',
      uploadedOn: '01 Mar 2024',
      expiryDate: '28 Feb 2026',
      status: 'Expiring Soon',
      fileName: 'ISO_9001_2015_Certificate.pdf',
      fileSize: '1.9 MB',
      uploadedTime: '01 Mar 2024, 01:20 PM',
      uploadedBy: 'Admin User',
      documentNumber: 'CERT-ISO-9001-2024',
      issuedBy: 'Quality Registrar Systems',
      description: 'Quality management system standard certification.'
    },
    {
      id: 10,
      name: 'Environmental Compliance',
      category: 'Regulatory',
      documentType: 'Compliance',
      fileFormat: 'PDF',
      uploadedOn: '12 Jun 2024',
      expiryDate: '12 Jun 2026',
      status: 'Active',
      fileName: 'Pollution_Control_NOC_2024.pdf',
      fileSize: '2.1 MB',
      uploadedTime: '12 Jun 2024, 11:30 AM',
      uploadedBy: 'Admin User',
      documentNumber: 'PCB-NOC-TG-2024',
      issuedBy: 'State Pollution Control Board',
      description: 'Consent for operation and environmental clearance clearance certificate.'
    }
  ]);

  // Tab Filtering
  const filteredDocuments = (documentsList || []).filter((doc) => {
    const q = (searchQuery || '').toLowerCase();
    const matchesSearch = 
      (doc.name || (doc as any).documentName || '')?.toLowerCase().includes(q) ||
      (doc.category || '')?.toLowerCase().includes(q) ||
      (doc.documentType || '')?.toLowerCase().includes(q) ||
      (doc.status || '')?.toLowerCase().includes(q);

    if (!matchesSearch) return false;

    if (activeTab === 'Statutory') return doc.category === 'Statutory';
    if (activeTab === 'Regulatory') return doc.category === 'Regulatory';
    if (activeTab === 'Corporate') return doc.category === 'Corporate';
    if (activeTab === 'Financial') return doc.category === 'Financial';
    if (activeTab === 'Others') return doc.category === 'Others';
    return true; // All Documents
  });

  const selectedDoc = (documentsList && documentsList.find(d => d.id === selectedDocId)) || documentsList[0] || ({} as DocumentItem);

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedRowIds(filteredDocuments.map(d => d.id));
    } else {
      setSelectedRowIds([]);
    }
  };

  const handleRowCheckbox = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedRowIds(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDocName.trim()) return;

    const newId = documentsList.length + 1;
    const newDoc: DocumentItem = {
      id: newId,
      name: newDocName,
      category: newCategory,
      documentType: newDocType,
      fileFormat: newFileFormat,
      uploadedOn: '28 Oct 2026',
      expiryDate: '-',
      status: 'Verified',
      fileName: `${newDocName.toLowerCase().replace(/\s+/g, '_')}.${newFileFormat.toLowerCase()}`,
      fileSize: '1.5 MB',
      uploadedTime: '28 Oct 2026, 10:45 AM',
      uploadedBy: 'Admin User',
      documentNumber: newDocNumber || `DOC-${newId}-2026`,
      issuedBy: newIssuedBy || 'Issuing Authority',
      description: newDescription || `Uploaded document record for ${newDocName}.`
    };

    setDocumentsList([newDoc, ...documentsList]);
    setSelectedDocId(newId);
    setIsUploadModalOpen(false);
    setNewDocName('');
    setNewDocNumber('');
    setNewIssuedBy('');
    setNewDescription('');
  };

  return (
    <div className="cdoc-container">
      {/* Top Application Header */}
      <Header />

      <div className="cdoc-content">
        {/* Title Area */}
        <div className="cdoc-header-row">
          <div className="cdoc-title-area">
            <h1>Company Documents</h1>
            <p>Manage all statutory, regulatory, corporate and operational documents.</p>
          </div>

          {/* Right Action Controls */}
          <div className="cdoc-actions-area">
            <button className="cdoc-select-btn" type="button">
              <span>{selectedSubsidiary}</span>
              <ChevronDown size={14} />
            </button>

            <div className="cdoc-status-pill">
              <span className="cdoc-status-dot"></span>
              <span>Active</span>
              <ChevronDown size={13} style={{ marginLeft: 2 }} />
            </div>

            <button 
              className="cdoc-btn-upload"
              onClick={() => setIsUploadModalOpen(true)}
              type="button"
            >
              <Upload size={14} />
              <span>Upload Document</span>
            </button>
          </div>
        </div>

        {/* 4 KPI Top Stat Cards */}
        <div className="cdoc-kpi-grid">
          {/* Card 1: Total Documents */}
          <div className="cdoc-kpi-card card-blue">
            <div className="cdoc-kpi-icon-box blue">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <path d="M14 2H6C4.89543 2 4 2.89543 4 4V20C4 21.1046 4.89543 22 6 22H18C19.1046 22 20 21.1046 20 20V8L14 2Z" fill="#2563eb" />
                <path d="M14 2V8H20" fill="#93c5fd" />
                <line x1="8" y1="13" x2="16" y2="13" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" />
                <line x1="8" y1="17" x2="13" y2="17" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </div>
            <div className="cdoc-kpi-info">
              <span className="cdoc-kpi-title">Total Documents</span>
              <span className="cdoc-kpi-value">24</span>
              <div className="cdoc-kpi-trend">
                <ArrowUp size={11} strokeWidth={2.8} />
                <span>+33%</span>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 2: Verified Documents */}
          <div className="cdoc-kpi-card card-green">
            <div className="cdoc-kpi-icon-box green">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <path d="M12 2L4 5V11.09C4 16.14 7.41 20.85 12 22C16.59 20.85 20 16.14 20 11.09V5L12 2Z" fill="#16a34a" />
                <path d="M8.5 11.5L11 14L15.5 9.5" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div className="cdoc-kpi-info">
              <span className="cdoc-kpi-title">Verified Documents</span>
              <span className="cdoc-kpi-value">18</span>
              <div className="cdoc-kpi-trend">
                <ArrowUp size={11} strokeWidth={2.8} />
                <span>+20%</span>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 3: Expiring Soon */}
          <div className="cdoc-kpi-card card-rose">
            <div className="cdoc-kpi-icon-box rose">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10.5" fill="#ef4444" />
                <line x1="12" y1="7" x2="12" y2="13" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" />
                <circle cx="12" cy="16.8" r="1.3" fill="#ffffff" />
              </svg>
            </div>
            <div className="cdoc-kpi-info">
              <span className="cdoc-kpi-title">Expiring Soon</span>
              <span className="cdoc-kpi-value">3</span>
              <div className="cdoc-kpi-trend negative">
                <ArrowUp size={11} strokeWidth={2.8} color="#dc2626" />
                <span style={{ color: '#dc2626' }}>+0%</span>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 4: Document Categories */}
          <div className="cdoc-kpi-card card-purple">
            <div className="cdoc-kpi-icon-box purple">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="#7c3aed">
                <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                <path d="M19.5 11c1.38 0 2.5-1.12 2.5-2.5S20.88 6 19.5 6s-2.5 1.12-2.5 2.5 1.12 2.5 2.5 2.5zm0 1.5c-1.25 0-2.45.31-3.5.85 1.19.89 2 2.21 2 3.65v2h5v-2c0-1.87-3.33-2.85-5.5-2.85z" />
                <path d="M4.5 11c1.38 0 2.5-1.12 2.5-2.5S5.88 6 4.5 6 2 7.12 2 8.5 3.12 11 4.5 11zm0 1.5C2.33 12.5 0 13.48 0 15.35v2h5v-2c0-1.44.81-2.76 2-3.65-1.05-.54-2.25-.85-3.5-.85z" />
              </svg>
            </div>
            <div className="cdoc-kpi-info">
              <span className="cdoc-kpi-title">Document Categories</span>
              <span className="cdoc-kpi-value">8</span>
              <div className="cdoc-kpi-trend">
                <ArrowUp size={11} strokeWidth={2.8} />
                <span>+0%</span>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>
        </div>

        {/* Top Section: Table (Left) + Document Details (Right) Equal Height Grid */}
        <div className={`cdoc-table-details-grid ${!isDetailsOpen ? 'details-closed' : ''}`}>
          
          {/* Left Table Card */}
          <div className="cdoc-card cdoc-table-card">
            {/* Header: Tabs & Search / Filter */}
            <div className="cdoc-card-header">
              <div className="cdoc-tabs-nav">
                <button 
                  className={`cdoc-tab-btn ${activeTab === 'All Documents' ? 'active' : ''}`}
                  onClick={() => setActiveTab('All Documents')}
                >
                  All Documents (24)
                </button>
                <button 
                  className={`cdoc-tab-btn ${activeTab === 'Statutory' ? 'active' : ''}`}
                  onClick={() => setActiveTab('Statutory')}
                >
                  Statutory (8)
                </button>
                <button 
                  className={`cdoc-tab-btn ${activeTab === 'Regulatory' ? 'active' : ''}`}
                  onClick={() => setActiveTab('Regulatory')}
                >
                  Regulatory (5)
                </button>
                <button 
                  className={`cdoc-tab-btn ${activeTab === 'Corporate' ? 'active' : ''}`}
                  onClick={() => setActiveTab('Corporate')}
                >
                  Corporate (6)
                </button>
                <button 
                  className={`cdoc-tab-btn ${activeTab === 'Financial' ? 'active' : ''}`}
                  onClick={() => setActiveTab('Financial')}
                >
                  Financial (3)
                </button>
                <button 
                  className={`cdoc-tab-btn ${activeTab === 'Others' ? 'active' : ''}`}
                  onClick={() => setActiveTab('Others')}
                >
                  Others (2)
                </button>
              </div>

              <div className="cdoc-table-controls">
                <div className="cdoc-search-box">
                  <Search size={13} />
                  <input 
                    type="text" 
                    placeholder="Search by document name, category..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Table Data */}
            <div className="cdoc-table-wrapper">
              <table className="cdoc-table">
                <thead>
                  <tr>
                    <th className="cdoc-th-num">#</th>
                    <th>Document Name</th>
                    <th>Category</th>
                    <th>Document Type</th>
                    <th>File Type</th>
                    <th>Uploaded On</th>
                    <th>Expiry Date</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredDocuments.length === 0 ? (
                    <tr>
                      <td colSpan={8} style={{ textAlign: 'center', padding: '36px', color: '#94a3b8' }}>
                        No documents found
                      </td>
                    </tr>
                  ) : (
                    filteredDocuments.map((item, idx) => {
                      const isSelected = selectedDocId === item.id;

                      const catClass = (item.category || '').toLowerCase();
                      const statusClass = item.status === 'Expiring Soon' 
                        ? 'expiring' 
                        : (item.status || '').toLowerCase();

                      return (
                        <tr 
                          key={item.id} 
                          className={`${isSelected ? 'selected-row' : ''}`}
                          onClick={() => {
                            setSelectedDocId(item.id);
                            if (!isDetailsOpen) setIsDetailsOpen(true);
                          }}
                        >
                          <td className="cdoc-td-num">{idx + 1}</td>
                          <td>
                            <div className="cdoc-name-cell">
                              <FileText 
                                size={14} 
                                className={`cdoc-file-icon ${(item.fileFormat || 'pdf').toLowerCase()}`}
                              />
                              <span className="cdoc-name-text">{item.name}</span>
                            </div>
                          </td>
                          <td>
                            <span className={`cdoc-cat-badge ${catClass}`}>
                              {item.category}
                            </span>
                          </td>
                          <td>
                            <span className="cdoc-type-text">{item.documentType}</span>
                          </td>
                          <td>
                            <span className={`cdoc-fmt-badge ${(item.fileFormat || 'pdf').toLowerCase()}`}>
                              {item.fileFormat}
                            </span>
                          </td>
                          <td>
                            <span className="cdoc-date-text">{item.uploadedOn}</span>
                          </td>
                          <td>
                            <span className="cdoc-date-text">{item.expiryDate}</span>
                          </td>
                          <td>
                            <span className={`cdoc-status-badge ${statusClass}`}>
                              {item.status}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Table Footer */}
            <div className="cdoc-table-footer">
              <div>
                Showing {filteredDocuments.length === 0 ? 0 : 1} to {filteredDocuments.length} of {documentsList.length} documents
              </div>

              <div className="cdoc-pagination-controls">
                <div className="cdoc-page-btns">
                  <button 
                    className="cdoc-page-btn" 
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  >
                    &lt;
                  </button>
                  <button className="cdoc-page-btn active">1</button>
                  <button className="cdoc-page-btn">2</button>
                  <button className="cdoc-page-btn">3</button>
                  <button className="cdoc-page-btn">&gt;</button>
                </div>

                <select className="cdoc-page-size-select" defaultValue="10">
                  <option value="10">10 / page</option>
                  <option value="25">25 / page</option>
                  <option value="50">50 / page</option>
                </select>
              </div>
            </div>
          </div>

          {/* Right Column: Document Details Card (Equal Height) */}
          {isDetailsOpen && (
            <div className="cdoc-card cdoc-details-card">
              <div className="cdoc-details-body">
                {/* Header */}
                <div className="cdoc-details-header">
                  <h3>Document Details</h3>
                  <button 
                    className="cdoc-close-btn" 
                    onClick={() => setIsDetailsOpen(false)}
                    title="Close"
                    type="button"
                  >
                    <X size={16} />
                  </button>
                </div>

                {/* Banner Box */}
                <div className="cdoc-details-banner">
                  <div className="cdoc-banner-icon-box">
                    <span>{selectedDoc.fileFormat}</span>
                  </div>
                  <div className="cdoc-banner-meta">
                    <div className="cdoc-banner-top">
                      <span className="cdoc-banner-name">{selectedDoc.name}</span>
                      <span className="cdoc-status-badge verified">
                        ● {selectedDoc.status}
                      </span>
                    </div>
                    <div className="cdoc-banner-badges">
                      <span className="cdoc-badge-pill statutory">{selectedDoc.category}</span>
                      <span className="cdoc-badge-pill">{selectedDoc.documentType}</span>
                    </div>
                  </div>
                </div>

                {/* Sub-Tabs */}
                <div className="cdoc-details-tabs">
                  <button 
                    className={`cdoc-dtab-btn ${activeDetailsTab === 'Details' ? 'active' : ''}`}
                    onClick={() => setActiveDetailsTab('Details')}
                  >
                    Details
                  </button>
                  <button 
                    className={`cdoc-dtab-btn ${activeDetailsTab === 'Version History' ? 'active' : ''}`}
                    onClick={() => setActiveDetailsTab('Version History')}
                  >
                    Version History
                  </button>
                  <button 
                    className={`cdoc-dtab-btn ${activeDetailsTab === 'Access Control' ? 'active' : ''}`}
                    onClick={() => setActiveDetailsTab('Access Control')}
                  >
                    Access Control
                  </button>
                  <button 
                    className={`cdoc-dtab-btn ${activeDetailsTab === 'Activity' ? 'active' : ''}`}
                    onClick={() => setActiveDetailsTab('Activity')}
                  >
                    Activity
                  </button>
                </div>

                {/* Tab: Details */}
                {activeDetailsTab === 'Details' && (
                  <>
                    <div className="cdoc-details-list">
                      <div className="cdoc-kv-row">
                        <span className="cdoc-kv-label">Document Name</span>
                        <span className="cdoc-kv-value">{selectedDoc.name}</span>
                      </div>

                      <div className="cdoc-kv-row">
                        <span className="cdoc-kv-label">Category</span>
                        <span className="cdoc-kv-value">{selectedDoc.category}</span>
                      </div>

                      <div className="cdoc-kv-row">
                        <span className="cdoc-kv-label">Document Type</span>
                        <span className="cdoc-kv-value">{selectedDoc.documentType}</span>
                      </div>

                      <div className="cdoc-kv-row">
                        <span className="cdoc-kv-label">File Name</span>
                        <span className="cdoc-kv-value" style={{ color: '#2563eb' }}>{selectedDoc.fileName}</span>
                      </div>

                      <div className="cdoc-kv-row">
                        <span className="cdoc-kv-label">File Size</span>
                        <span className="cdoc-kv-value">{selectedDoc.fileSize}</span>
                      </div>

                      <div className="cdoc-kv-row">
                        <span className="cdoc-kv-label">Uploaded On</span>
                        <span className="cdoc-kv-value">{selectedDoc.uploadedTime}</span>
                      </div>

                      <div className="cdoc-kv-row">
                        <span className="cdoc-kv-label">Uploaded By</span>
                        <span className="cdoc-kv-value">{selectedDoc.uploadedBy}</span>
                      </div>

                      <div className="cdoc-kv-row">
                        <span className="cdoc-kv-label">Expiry Date</span>
                        <span className="cdoc-kv-value">{selectedDoc.expiryDate}</span>
                      </div>

                      <div className="cdoc-kv-row">
                        <span className="cdoc-kv-label">Status</span>
                        <span className="cdoc-status-badge verified">
                          ● {selectedDoc.status}
                        </span>
                      </div>

                      <div className="cdoc-kv-row">
                        <span className="cdoc-kv-label">Document Number</span>
                        <span className="cdoc-kv-value">{selectedDoc.documentNumber}</span>
                      </div>

                      <div className="cdoc-kv-row">
                        <span className="cdoc-kv-label">Issued By</span>
                        <span className="cdoc-kv-value">{selectedDoc.issuedBy}</span>
                      </div>
                    </div>

                    {/* Description Box */}
                    <div className="cdoc-desc-box">
                      <span className="cdoc-desc-title">Description</span>
                      <p className="cdoc-desc-content">
                        {selectedDoc.description}
                      </p>
                    </div>
                  </>
                )}

                {/* Tab: Version History */}
                {activeDetailsTab === 'Version History' && (
                  <div className="cdoc-tab-empty-pane">
                    <div className="cdoc-vh-item current">
                      <div className="cdoc-vh-header">
                        <span className="cdoc-vh-ver">v1.2 (Current)</span>
                        <span className="cdoc-status-badge verified">● Current</span>
                      </div>
                      <span className="cdoc-vh-date">{selectedDoc.uploadedTime}</span>
                      <span className="cdoc-vh-by">Updated by {selectedDoc.uploadedBy}</span>
                    </div>
                    <div className="cdoc-vh-item">
                      <div className="cdoc-vh-header">
                        <span className="cdoc-vh-ver">v1.1</span>
                      </div>
                      <span className="cdoc-vh-date">10 Jan 2024, 02:15 PM</span>
                      <span className="cdoc-vh-by">Updated by Admin User</span>
                    </div>
                  </div>
                )}

                {/* Tab: Access Control */}
                {activeDetailsTab === 'Access Control' && (
                  <div className="cdoc-tab-empty-pane">
                    <div className="cdoc-ac-row">
                      <span className="cdoc-kv-label">Access Level</span>
                      <span className="cdoc-kv-value">Confidential (Board & Admin)</span>
                    </div>
                    <div className="cdoc-ac-row">
                      <span className="cdoc-kv-label">Allowed Roles</span>
                      <span className="cdoc-kv-value">Admin, Director, Auditor</span>
                    </div>
                    <div className="cdoc-ac-row">
                      <span className="cdoc-kv-label">Downloadable</span>
                      <span className="cdoc-status-badge verified">● Allowed</span>
                    </div>
                  </div>
                )}

                {/* Tab: Activity */}
                {activeDetailsTab === 'Activity' && (
                  <div className="cdoc-tab-empty-pane">
                    <div className="cdoc-act-item">
                      <span className="cdoc-act-dot">●</span>
                      <div className="cdoc-act-info">
                        <span className="cdoc-act-text">Document marked as Verified</span>
                        <span className="cdoc-act-time">{selectedDoc.uploadedTime}</span>
                      </div>
                    </div>
                    <div className="cdoc-act-item">
                      <span className="cdoc-act-dot">●</span>
                      <div className="cdoc-act-info">
                        <span className="cdoc-act-text">Document uploaded into system</span>
                        <span className="cdoc-act-time">{selectedDoc.uploadedTime}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Bottom Action Buttons */}
              <div className="cdoc-details-actions">
                <button className="cdoc-btn-download" type="button">
                  <Download size={14} />
                  <span>Download</span>
                </button>

                <button className="cdoc-btn-view" type="button">
                  <Eye size={14} />
                  <span>View</span>
                </button>

                <button className="cdoc-btn-more-doc" type="button">
                  <span>More</span>
                  <ChevronDown size={14} />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Bottom 3 Analytics Cards (Full Width Row) */}
        <div className="cdoc-analytics-row">
          {/* Card 1: Documents by Category */}
          <div className="cdoc-chart-card">
            <div className="cdoc-chart-header">
              <PieChartIcon size={14} className="cdoc-chart-icon" />
              <h3>Documents by Category</h3>
            </div>

            <div className="cdoc-donut-container">
              <div className="cdoc-donut-svg-wrapper">
                <svg viewBox="0 0 100 100">
                  {/* Statutory: 33.3% (8/24) -> dash 33.3 66.7, offset 25 */}
                  <circle cx="50" cy="50" r="38" fill="none" stroke="#2563eb" strokeWidth="16" strokeDasharray="33.3 66.7" strokeDashoffset="25" />
                  {/* Corporate: 25.0% (6/24) -> dash 25 75, offset -8.3 */}
                  <circle cx="50" cy="50" r="38" fill="none" stroke="#a855f7" strokeWidth="16" strokeDasharray="25 75" strokeDashoffset="-8.3" />
                  {/* Regulatory: 20.8% (5/24) -> dash 20.8 79.2, offset -33.3 */}
                  <circle cx="50" cy="50" r="38" fill="none" stroke="#eab308" strokeWidth="16" strokeDasharray="20.8 79.2" strokeDashoffset="-33.3" />
                  {/* Financial: 12.5% (3/24) -> dash 12.5 87.5, offset -54.1 */}
                  <circle cx="50" cy="50" r="38" fill="none" stroke="#10b981" strokeWidth="16" strokeDasharray="12.5 87.5" strokeDashoffset="-54.1" />
                  {/* Others: 8.3% (2/24) -> dash 8.3 91.7, offset -66.6 */}
                  <circle cx="50" cy="50" r="38" fill="none" stroke="#f43f5e" strokeWidth="16" strokeDasharray="8.3 91.7" strokeDashoffset="-66.6" />
                  
                  <text x="50" y="46" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0f172a">24</text>
                  <text x="50" y="58" textAnchor="middle" fontSize="7" fill="#64748b">Total Documents</text>
                </svg>
              </div>

              <div className="cdoc-donut-legend-col">
                <div className="cdoc-legend-row">
                  <div className="cdoc-legend-left">
                    <span className="cdoc-legend-dot" style={{ backgroundColor: '#2563eb' }}></span>
                    <span className="cdoc-legend-name">Statutory</span>
                  </div>
                  <span className="cdoc-legend-val">33.3% (8)</span>
                </div>
                <div className="cdoc-legend-row">
                  <div className="cdoc-legend-left">
                    <span className="cdoc-legend-dot" style={{ backgroundColor: '#a855f7' }}></span>
                    <span className="cdoc-legend-name">Corporate</span>
                  </div>
                  <span className="cdoc-legend-val">25.0% (6)</span>
                </div>
                <div className="cdoc-legend-row">
                  <div className="cdoc-legend-left">
                    <span className="cdoc-legend-dot" style={{ backgroundColor: '#eab308' }}></span>
                    <span className="cdoc-legend-name">Regulatory</span>
                  </div>
                  <span className="cdoc-legend-val">20.8% (5)</span>
                </div>
                <div className="cdoc-legend-row">
                  <div className="cdoc-legend-left">
                    <span className="cdoc-legend-dot" style={{ backgroundColor: '#10b981' }}></span>
                    <span className="cdoc-legend-name">Financial</span>
                  </div>
                  <span className="cdoc-legend-val">12.5% (3)</span>
                </div>
                <div className="cdoc-legend-row">
                  <div className="cdoc-legend-left">
                    <span className="cdoc-legend-dot" style={{ backgroundColor: '#f43f5e' }}></span>
                    <span className="cdoc-legend-name">Others</span>
                  </div>
                  <span className="cdoc-legend-val">8.3% (2)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Card 2: Document Status */}
          <div className="cdoc-chart-card">
            <div className="cdoc-chart-header">
              <PieChartIcon size={14} className="cdoc-chart-icon" />
              <h3>Document Status</h3>
            </div>

            <div className="cdoc-donut-container">
              <div className="cdoc-donut-svg-wrapper">
                <svg viewBox="0 0 100 100">
                  {/* Verified: 75% (18/24) -> dash 75 25, offset 25 */}
                  <circle cx="50" cy="50" r="38" fill="none" stroke="#10b981" strokeWidth="16" strokeDasharray="75 25" strokeDashoffset="25" />
                  {/* Active: 16.7% (4/24) -> dash 16.7 83.3, offset -50 */}
                  <circle cx="50" cy="50" r="38" fill="none" stroke="#06b6d4" strokeWidth="16" strokeDasharray="16.7 83.3" strokeDashoffset="-50" />
                  {/* Expiring Soon: 8.3% (2/24) -> dash 8.3 91.7, offset -66.7 */}
                  <circle cx="50" cy="50" r="38" fill="none" stroke="#f59e0b" strokeWidth="16" strokeDasharray="8.3 91.7" strokeDashoffset="-66.7" />
                  
                  <text x="50" y="46" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0f172a">24</text>
                  <text x="50" y="58" textAnchor="middle" fontSize="7" fill="#64748b">Total Documents</text>
                </svg>
              </div>

              <div className="cdoc-donut-legend-col">
                <div className="cdoc-legend-row">
                  <div className="cdoc-legend-left">
                    <span className="cdoc-legend-dot" style={{ backgroundColor: '#10b981' }}></span>
                    <span className="cdoc-legend-name">Verified</span>
                  </div>
                  <span className="cdoc-legend-val">75.0% (18)</span>
                </div>
                <div className="cdoc-legend-row">
                  <div className="cdoc-legend-left">
                    <span className="cdoc-legend-dot" style={{ backgroundColor: '#06b6d4' }}></span>
                    <span className="cdoc-legend-name">Active</span>
                  </div>
                  <span className="cdoc-legend-val">16.7% (4)</span>
                </div>
                <div className="cdoc-legend-row">
                  <div className="cdoc-legend-left">
                    <span className="cdoc-legend-dot" style={{ backgroundColor: '#f59e0b' }}></span>
                    <span className="cdoc-legend-name">Expiring Soon</span>
                  </div>
                  <span className="cdoc-legend-val">8.3% (2)</span>
                </div>
                <div className="cdoc-legend-row">
                  <div className="cdoc-legend-left">
                    <span className="cdoc-legend-dot" style={{ backgroundColor: '#ef4444' }}></span>
                    <span className="cdoc-legend-name">Expired</span>
                  </div>
                  <span className="cdoc-legend-val">0.0% (0)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Card 3: Expiry Timeline */}
          <div className="cdoc-chart-card">
            <div className="cdoc-chart-header">
              <BarChart2 size={14} className="cdoc-chart-icon" />
              <h3>Expiry Timeline</h3>
            </div>

            <div className="cdoc-barchart-wrapper">
              <div className="cdoc-y-axis-title">No. of Documents</div>
              
              <div className="cdoc-barchart-inner">
                {/* Bar 1: < 3 Months (2) */}
                <div className="cdoc-bar-item">
                  <span className="cdoc-bar-num">2</span>
                  <div className="cdoc-bar-rect" style={{ height: '35%', backgroundColor: '#eab308' }}></div>
                  <span className="cdoc-bar-label">&lt; 3 Months</span>
                </div>

                {/* Bar 2: 3 - 6 Months (3) */}
                <div className="cdoc-bar-item">
                  <span className="cdoc-bar-num">3</span>
                  <div className="cdoc-bar-rect" style={{ height: '50%', backgroundColor: '#f97316' }}></div>
                  <span className="cdoc-bar-label">3 - 6 Months</span>
                </div>

                {/* Bar 3: 6 - 12 Months (5) */}
                <div className="cdoc-bar-item">
                  <span className="cdoc-bar-num">5</span>
                  <div className="cdoc-bar-rect" style={{ height: '80%', backgroundColor: '#3b82f6' }}></div>
                  <span className="cdoc-bar-label">6 - 12 Months</span>
                </div>

                {/* Bar 4: > 1 Year (0) */}
                <div className="cdoc-bar-item">
                  <span className="cdoc-bar-num">0</span>
                  <div className="cdoc-bar-rect" style={{ height: '4px', backgroundColor: '#94a3b8' }}></div>
                  <span className="cdoc-bar-label">&gt; 1 Year</span>
                </div>
              </div>

              <div className="cdoc-x-axis-title">Timeline</div>
            </div>
          </div>
        </div>
      </div>

      {/* Upload Document Modal */}
      {isUploadModalOpen && (
        <div className="cdoc-modal-overlay" onClick={() => setIsUploadModalOpen(false)}>
          <div className="cdoc-modal" onClick={(e) => e.stopPropagation()}>
            <div className="cdoc-modal-header">
              <h3>Upload Company Document</h3>
              <button 
                className="cdoc-close-btn" 
                onClick={() => setIsUploadModalOpen(false)}
                type="button"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleUploadSubmit}>
              <div className="cdoc-modal-body">
                <div className="cdoc-form-group">
                  <label>Document Name *</label>
                  <input 
                    type="text" 
                    required 
                    placeholder="e.g. Certificate of Incorporation"
                    value={newDocName}
                    onChange={(e) => setNewDocName(e.target.value)}
                  />
                </div>

                <div className="cdoc-form-group">
                  <label>Category *</label>
                  <select 
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as any)}
                  >
                    <option value="Statutory">Statutory</option>
                    <option value="Regulatory">Regulatory</option>
                    <option value="Corporate">Corporate</option>
                    <option value="Financial">Financial</option>
                    <option value="Others">Others</option>
                  </select>
                </div>

                <div className="cdoc-form-group">
                  <label>Document Type *</label>
                  <input 
                    type="text" 
                    required 
                    placeholder="e.g. Incorporation, Governing Document"
                    value={newDocType}
                    onChange={(e) => setNewDocType(e.target.value)}
                  />
                </div>

                <div className="cdoc-form-group">
                  <label>File Format *</label>
                  <select 
                    value={newFileFormat}
                    onChange={(e) => setNewFileFormat(e.target.value as any)}
                  >
                    <option value="PDF">PDF</option>
                    <option value="DOCX">DOCX</option>
                  </select>
                </div>

                <div className="cdoc-form-group">
                  <label>Document Number / Reference</label>
                  <input 
                    type="text" 
                    placeholder="e.g. CIN: U40100TG2024PLC123456"
                    value={newDocNumber}
                    onChange={(e) => setNewDocNumber(e.target.value)}
                  />
                </div>

                <div className="cdoc-form-group">
                  <label>Issued By</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Ministry of Corporate Affairs"
                    value={newIssuedBy}
                    onChange={(e) => setNewIssuedBy(e.target.value)}
                  />
                </div>

                <div className="cdoc-form-group">
                  <label>Description</label>
                  <textarea 
                    rows={2}
                    placeholder="Short description of the document..."
                    value={newDescription}
                    onChange={(e) => setNewDescription(e.target.value)}
                  />
                </div>
              </div>

              <div className="cdoc-modal-footer">
                <button 
                  type="button" 
                  className="cdoc-modal-btn-cancel"
                  onClick={() => setIsUploadModalOpen(false)}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="cdoc-modal-btn-submit"
                >
                  Upload
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CompanyDocuments;
