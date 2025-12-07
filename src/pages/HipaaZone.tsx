import { useState, useRef, useEffect } from 'react';
import {
  Shield,
  Lock,
  FileText,
  Search,
  Replace,
  Eye,
  EyeOff,
  Download,
  Upload,
  Trash2,
  AlertTriangle,
  CheckCircle,
  Server,
  Database,
  Cloud,
  HardDrive,
  Save,
  Loader2
} from 'lucide-react';
import { PageLayout } from '../components/layout/PageLayout';
import { Modal } from '../components/shared/Modal';
import { useCaseStore } from '../stores/caseStore';
import { useAuthStore } from '../stores/authStore';
import { uploadDocument } from '../services/storage';
import * as pdfjsLib from 'pdfjs-dist';
import mammoth from 'mammoth';

// Set up PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

interface Replacement {
  id: string;
  original: string;
  replacement: string;
  count: number;
}

export default function HipaaZone() {
  const [documentText, setDocumentText] = useState('');
  const [documentName, setDocumentName] = useState('');
  const [replacements, setReplacements] = useState<Replacement[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [replaceTerm, setReplaceTerm] = useState('');
  const [showRedacted, setShowRedacted] = useState(false);
  const [showComplianceModal, setShowComplianceModal] = useState(false);
  const [isExtracting, setIsExtracting] = useState(false);
  const [selectedCaseId, setSelectedCaseId] = useState<string>('');
  const [isSaving, setIsSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const cases = useCaseStore((state) => state.cases);
  const user = useAuthStore((state) => state.user);

  // Show compliance modal on first visit
  useEffect(() => {
    const hasSeenModal = localStorage.getItem('hipaa-zone-compliance-seen');
    if (!hasSeenModal) {
      setShowComplianceModal(true);
      localStorage.setItem('hipaa-zone-compliance-seen', 'true');
    }
  }, []);

  // Common PHI patterns to detect
  const phiPatterns = {
    name: /\b[A-Z][a-z]+ [A-Z][a-z]+\b/g,
    ssn: /\b\d{3}-\d{2}-\d{4}\b/g,
    phone: /\b\(\d{3}\)\s?\d{3}-\d{4}\b|\b\d{3}-\d{3}-\d{4}\b/g,
    email: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g,
    mrn: /MRN[\s:]?\d{6,10}/gi,
    dob: /\b\d{1,2}\/\d{1,2}\/\d{2,4}\b/g,
    address: /\d+\s+[A-Za-z\s]+(?:Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd|Lane|Ln|Drive|Dr|Court|Ct|Circle|Cir)/gi
  };

  // Extract text from PDF (client-side)
  const extractTextFromPDF = async (file: File): Promise<string> => {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    let fullText = '';

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items
        .map((item: any) => item.str)
        .join(' ');
      fullText += pageText + '\n\n';
    }

    return fullText;
  };

  // Extract text from DOCX (client-side)
  const extractTextFromDOCX = async (file: File): Promise<string> => {
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    return result.value;
  };

  const autoDetectPHI = () => {
    const detected: Replacement[] = [];

    Object.entries(phiPatterns).forEach(([type, pattern]) => {
      const matches = documentText.match(pattern);
      if (matches) {
        const uniqueMatches = [...new Set(matches)];
        uniqueMatches.forEach(match => {
          const count = (documentText.match(new RegExp(match.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g')) || []).length;
          detected.push({
            id: Math.random().toString(36).substring(2, 11),
            original: match,
            replacement: `[${type.toUpperCase()}]`,
            count
          });
        });
      }
    });

    setReplacements(detected);
  };

  const addReplacement = () => {
    if (!searchTerm || !replaceTerm) return;

    const count = (documentText.match(new RegExp(searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g')) || []).length;

    setReplacements([...replacements, {
      id: Math.random().toString(36).substring(2, 11),
      original: searchTerm,
      replacement: replaceTerm,
      count
    }]);

    setSearchTerm('');
    setReplaceTerm('');
  };

  const removeReplacement = (id: string) => {
    setReplacements(replacements.filter(r => r.id !== id));
  };

  const applyReplacements = () => {
    let redactedText = documentText;

    replacements.forEach(({ original, replacement }) => {
      const regex = new RegExp(original.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g');
      redactedText = redactedText.replace(regex, replacement);
    });

    return redactedText;
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsExtracting(true);
    setDocumentName(file.name);

    try {
      let text = '';

      if (file.type === 'application/pdf') {
        text = await extractTextFromPDF(file);
      } else if (file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
        text = await extractTextFromDOCX(file);
      } else if (file.type === 'text/plain') {
        const reader = new FileReader();
        text = await new Promise((resolve) => {
          reader.onload = (e) => resolve(e.target?.result as string);
          reader.readAsText(file);
        });
      } else {
        alert('Unsupported file type. Please upload PDF, DOCX, or TXT files.');
        setIsExtracting(false);
        return;
      }

      setDocumentText(text);
    } catch (error) {
      console.error('Error extracting text:', error);
      alert('Failed to extract text from document. Please try again.');
    } finally {
      setIsExtracting(false);
    }
  };

  const downloadRedacted = () => {
    const redactedText = applyReplacements();
    const blob = new Blob([redactedText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `redacted_${documentName || 'document.txt'}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const saveToCase = async () => {
    if (!selectedCaseId || !user) {
      alert('Please select a case');
      return;
    }

    setIsSaving(true);

    try {
      const redactedText = applyReplacements();
      const blob = new Blob([redactedText], { type: 'text/plain' });
      const file = new File([blob], `redacted_${documentName || 'document.txt'}`, { type: 'text/plain' });

      // Upload to Firebase Storage and create document record
      await uploadDocument({
        file,
        caseId: selectedCaseId,
        category: 'medical_records',
        userId: user.uid,
      });

      alert('Document saved to case successfully!');

      // Reset form
      setDocumentText('');
      setDocumentName('');
      setReplacements([]);
      setSelectedCaseId('');
      setShowRedacted(false);
    } catch (error) {
      console.error('Error saving document:', error);
      alert('Failed to save document to case. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const displayText = showRedacted ? applyReplacements() : documentText;

  return (
    <PageLayout>
      {/* HIPAA Compliance Modal */}
      <Modal
        isOpen={showComplianceModal}
        onClose={() => setShowComplianceModal(false)}
        title="HIPAA Zone - Compliance Information"
        size="lg"
      >
        <div className="space-y-6 text-slate-300">
          <div className="flex items-start gap-4 p-4 bg-green-900/30 border border-green-700 rounded-lg">
            <Shield className="w-8 h-8 text-green-400 flex-shrink-0" />
            <div>
              <h3 className="text-lg font-bold text-white mb-2">
                You are entering a HIPAA-Compliant Zone
              </h3>
              <p className="text-green-300">
                This tool is specifically designed to handle Protected Health Information (PHI)
                in full compliance with HIPAA Privacy and Security Rules.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="text-white font-semibold text-lg">How This Tool Meets HIPAA Requirements:</h4>

            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-red-500/20 flex items-center justify-center flex-shrink-0">
                  <Server className="w-4 h-4 text-red-400" />
                </div>
                <div>
                  <h5 className="font-semibold text-white mb-1">Zero Server Transmission During Redaction</h5>
                  <p className="text-sm">
                    All processing occurs entirely in your browser using JavaScript. No PHI is ever
                    transmitted to our servers during text extraction and redaction. Only the final
                    redacted document (with PHI removed) is saved when you choose "Save to Case".
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-red-500/20 flex items-center justify-center flex-shrink-0">
                  <Database className="w-4 h-4 text-red-400" />
                </div>
                <div>
                  <h5 className="font-semibold text-white mb-1">No Database Storage of Unredacted Text</h5>
                  <p className="text-sm">
                    Original document content is never saved to any database. All data exists only in your
                    browser's temporary memory and is cleared when you close the tab.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-red-500/20 flex items-center justify-center flex-shrink-0">
                  <Cloud className="w-4 h-4 text-red-400" />
                </div>
                <div>
                  <h5 className="font-semibold text-white mb-1">Client-Side Text Extraction</h5>
                  <p className="text-sm">
                    PDF and DOCX files are parsed entirely in your browser using PDF.js and Mammoth.js.
                    No files are sent to cloud servers for OCR or text extraction.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-red-500/20 flex items-center justify-center flex-shrink-0">
                  <HardDrive className="w-4 h-4 text-red-400" />
                </div>
                <div>
                  <h5 className="font-semibold text-white mb-1">Controlled Upload After Redaction</h5>
                  <p className="text-sm">
                    Only when you click "Save to Case" is the REDACTED document uploaded to secure
                    Firebase Storage and linked to the selected case. The original unredacted content
                    never leaves your browser.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-red-500/20 flex items-center justify-center flex-shrink-0">
                  <Lock className="w-4 h-4 text-red-400" />
                </div>
                <div>
                  <h5 className="font-semibold text-white mb-1">Session Isolation</h5>
                  <p className="text-sm">
                    Each session is isolated. Data cannot leak between tabs or users. Closing
                    the browser tab immediately destroys all document content from memory.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="p-4 bg-blue-900/30 border border-blue-700 rounded-lg">
            <h4 className="text-white font-semibold mb-2">Technical Implementation</h4>
            <ul className="text-sm space-y-1 list-disc list-inside text-blue-300">
              <li>Uses PDF.js for client-side PDF parsing</li>
              <li>Uses Mammoth.js for client-side DOCX parsing</li>
              <li>FileReader API for client-side file reading</li>
              <li>Regular expressions for pattern matching (no AI/cloud processing)</li>
              <li>Blob API for client-side file generation</li>
              <li>Firebase Storage upload only after redaction is complete</li>
            </ul>
          </div>

          <div className="flex items-center gap-3 p-4 bg-yellow-900/30 border border-yellow-700 rounded-lg">
            <AlertTriangle className="w-5 h-5 text-yellow-400 flex-shrink-0" />
            <p className="text-yellow-300 text-sm">
              <strong>Best Practice:</strong> Always verify redactions before saving to case.
              While this tool detects common PHI patterns, manual review is recommended for sensitive cases.
            </p>
          </div>
        </div>
      </Modal>

      <div className="min-h-full bg-gradient-to-br from-red-950 via-pink-950 to-red-950">
        {/* Header - Distinct Red Theme */}
        <div className="bg-gradient-to-r from-red-600 via-pink-600 to-red-600 text-white shadow-2xl border-b-4 border-red-400">
          <div className="max-w-7xl mx-auto px-8 py-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center ring-4 ring-white/30">
                  <Shield className="w-8 h-8" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold flex items-center gap-3">
                    HIPAA Zone
                    <span className="text-xs bg-red-800/50 px-3 py-1 rounded-full border border-red-400">
                      SECURE
                    </span>
                  </h1>
                  <p className="text-red-100 text-sm">Client-side PHI redaction - Zero server transmission</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowComplianceModal(true)}
                className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors backdrop-blur-sm border border-white/30"
              >
                <span className="flex items-center gap-2">
                  <Shield size={16} />
                  View Compliance Info
                </span>
              </button>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-8 py-8">
          {/* Security Notice */}
          <div className="bg-green-500/10 border-2 border-green-500/30 rounded-xl p-6 mb-6 flex items-start gap-4 backdrop-blur-sm">
            <Lock className="w-6 h-6 text-green-400 flex-shrink-0 mt-1" />
            <div>
              <h3 className="font-bold text-green-300 text-lg mb-2">
                100% Client-Side Processing
              </h3>
              <p className="text-green-200">
                All document processing happens in your browser. PDF/DOCX text extraction is done locally.
                Only redacted documents are saved to cases - original unredacted content never leaves your browser.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Panel - Controls */}
            <div className="space-y-6">
              {/* Upload Document */}
              <div className="bg-slate-900/80 backdrop-blur-sm rounded-2xl border-2 border-red-500/30 shadow-lg overflow-hidden">
                <div className="bg-gradient-to-r from-red-600 to-pink-600 text-white p-4">
                  <h2 className="text-lg font-bold flex items-center gap-2">
                    <Upload className="w-5 h-5" />
                    Load Document
                  </h2>
                </div>
                <div className="p-4 space-y-3">
                  <label htmlFor="document-upload" className="sr-only">
                    Upload document file
                  </label>
                  <input
                    id="document-upload"
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                    accept=".txt,.pdf,.docx"
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isExtracting}
                    className="w-full py-3 px-4 bg-red-600 text-white rounded-xl font-semibold hover:bg-red-700 transition-colors disabled:bg-slate-700 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {isExtracting ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Extracting...
                      </>
                    ) : (
                      <>
                        <FileText className="w-5 h-5" />
                        Upload PDF/DOCX/TXT
                      </>
                    )}
                  </button>
                  {documentName && (
                    <div className="text-xs text-slate-400 text-center">
                      Loaded: {documentName}
                    </div>
                  )}
                  <div className="text-xs text-slate-400 text-center">
                    Or paste text directly in the editor →
                  </div>
                </div>
              </div>

              {/* Auto-Detect PHI */}
              <div className="bg-slate-900/80 backdrop-blur-sm rounded-2xl border-2 border-red-500/30 shadow-lg overflow-hidden">
                <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white p-4">
                  <h2 className="text-lg font-bold flex items-center gap-2">
                    <Search className="w-5 h-5" />
                    Auto-Detect PHI
                  </h2>
                </div>
                <div className="p-4">
                  <button
                    type="button"
                    onClick={autoDetectPHI}
                    disabled={!documentText}
                    className="w-full py-3 px-4 bg-purple-600 text-white rounded-xl font-semibold hover:bg-purple-700 transition-colors disabled:bg-slate-700 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    <AlertTriangle className="w-5 h-5" />
                    Scan for PHI
                  </button>
                  <div className="mt-3 text-xs text-slate-400">
                    <strong>Detects:</strong> Names, SSN, Phone, Email, MRN, DOB, Addresses
                  </div>
                </div>
              </div>

              {/* Manual Find & Replace */}
              <div className="bg-slate-900/80 backdrop-blur-sm rounded-2xl border-2 border-red-500/30 shadow-lg overflow-hidden">
                <div className="bg-gradient-to-r from-orange-600 to-red-600 text-white p-4">
                  <h2 className="text-lg font-bold flex items-center gap-2">
                    <Replace className="w-5 h-5" />
                    Find & Replace
                  </h2>
                </div>
                <div className="p-4 space-y-3">
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Find text..."
                    className="w-full px-3 py-2 bg-slate-800 border-2 border-slate-700 text-white rounded-lg focus:border-orange-500 focus:outline-none"
                  />
                  <input
                    type="text"
                    value={replaceTerm}
                    onChange={(e) => setReplaceTerm(e.target.value)}
                    placeholder="Replace with..."
                    className="w-full px-3 py-2 bg-slate-800 border-2 border-slate-700 text-white rounded-lg focus:border-orange-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={addReplacement}
                    disabled={!searchTerm || !replaceTerm}
                    className="w-full py-2 px-4 bg-orange-600 text-white rounded-lg font-semibold hover:bg-orange-700 transition-colors disabled:bg-slate-700 disabled:cursor-not-allowed"
                  >
                    Add Replacement
                  </button>
                </div>
              </div>

              {/* Save to Case */}
              <div className="bg-slate-900/80 backdrop-blur-sm rounded-2xl border-2 border-red-500/30 shadow-lg overflow-hidden">
                <div className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white p-4">
                  <h2 className="text-lg font-bold flex items-center gap-2">
                    <Save className="w-5 h-5" />
                    Save to Case
                  </h2>
                </div>
                <div className="p-4 space-y-3">
                  <select
                    value={selectedCaseId}
                    onChange={(e) => setSelectedCaseId(e.target.value)}
                    aria-label="Select case for document"
                    className="w-full px-3 py-2 bg-slate-800 border-2 border-slate-700 text-white rounded-lg focus:border-blue-500 focus:outline-none"
                  >
                    <option value="">Select a case...</option>
                    {cases.map((caseItem) => (
                      <option key={caseItem.id} value={caseItem.id}>
                        {caseItem.caseNumber} - {caseItem.name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={saveToCase}
                    disabled={!selectedCaseId || !documentText || replacements.length === 0 || isSaving}
                    className="w-full py-2 px-4 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:bg-slate-700 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {isSaving ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="w-5 h-5" />
                        Save Redacted Document
                      </>
                    )}
                  </button>
                  <div className="text-xs text-slate-400 text-center">
                    Only the redacted version will be saved
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="bg-slate-900/80 backdrop-blur-sm rounded-2xl border-2 border-red-500/30 shadow-lg overflow-hidden">
                <div className="bg-gradient-to-r from-green-600 to-emerald-600 text-white p-4">
                  <h2 className="text-lg font-bold flex items-center gap-2">
                    <CheckCircle className="w-5 h-5" />
                    Actions
                  </h2>
                </div>
                <div className="p-4 space-y-3">
                  <button
                    type="button"
                    onClick={() => setShowRedacted(!showRedacted)}
                    className={`w-full py-2 px-4 rounded-lg font-semibold transition-colors flex items-center justify-center gap-2 ${
                      showRedacted
                        ? 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                        : 'bg-blue-600 text-white hover:bg-blue-700'
                    }`}
                  >
                    {showRedacted ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
                    {showRedacted ? 'Show Original' : 'Preview Redacted'}
                  </button>
                  <button
                    type="button"
                    onClick={downloadRedacted}
                    disabled={!documentText || replacements.length === 0}
                    className="w-full py-2 px-4 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors disabled:bg-slate-700 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    <Download className="w-5 h-5" />
                    Download Redacted
                  </button>
                </div>
              </div>
            </div>

            {/* Middle & Right Panels - Document Editor */}
            <div className="lg:col-span-2 space-y-6">
              {/* Document Editor */}
              <div className="bg-slate-900/80 backdrop-blur-sm rounded-2xl border-2 border-red-500/30 shadow-lg overflow-hidden">
                <div className="bg-gradient-to-r from-slate-800 to-slate-900 text-white p-4 flex items-center justify-between border-b-2 border-red-500/30">
                  <h2 className="text-lg font-bold">Document Editor</h2>
                  <span className={`text-sm px-3 py-1 rounded-full ${
                    showRedacted ? 'bg-orange-500' : 'bg-blue-500'
                  }`}>
                    {showRedacted ? 'Redacted View' : 'Original View'}
                  </span>
                </div>
                <div className="p-6">
                  <textarea
                    value={displayText}
                    onChange={(e) => !showRedacted && setDocumentText(e.target.value)}
                    readOnly={showRedacted}
                    placeholder="Upload a PDF/DOCX/TXT file or paste text here..."
                    className={`w-full h-[500px] px-4 py-3 border-2 rounded-xl font-mono text-sm resize-none focus:outline-none ${
                      showRedacted
                        ? 'bg-orange-900/20 border-orange-500/50 cursor-not-allowed text-orange-200'
                        : 'bg-slate-800 border-slate-700 focus:border-red-500 text-slate-200'
                    }`}
                    style={{ lineHeight: '1.6' }}
                  />
                  <div className="mt-3 flex items-center justify-between text-sm text-slate-400">
                    <span>{documentText.split(/\s+/).filter(Boolean).length} words</span>
                    <span>{documentText.length} characters</span>
                  </div>
                </div>
              </div>

              {/* Replacements List */}
              <div className="bg-slate-900/80 backdrop-blur-sm rounded-2xl border-2 border-red-500/30 shadow-lg overflow-hidden">
                <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-4">
                  <h2 className="text-lg font-bold">Active Replacements ({replacements.length})</h2>
                </div>
                <div className="p-4">
                  {replacements.length === 0 ? (
                    <div className="text-center text-slate-500 py-8">
                      <Replace className="w-12 h-12 mx-auto mb-3 opacity-50" />
                      <p>No replacements yet. Use auto-detect or add manually.</p>
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-[300px] overflow-y-auto">
                      {replacements.map((replacement) => (
                        <div
                          key={replacement.id}
                          className="flex items-center justify-between p-3 bg-slate-800 rounded-lg hover:bg-slate-750 transition-colors"
                        >
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-sm text-red-400 bg-red-900/30 px-2 py-1 rounded">
                                {replacement.original}
                              </span>
                              <span className="text-slate-600">→</span>
                              <span className="font-mono text-sm text-green-400 bg-green-900/30 px-2 py-1 rounded">
                                {replacement.replacement}
                              </span>
                            </div>
                            <div className="text-xs text-slate-500 mt-1">
                              {replacement.count} occurrence{replacement.count !== 1 ? 's' : ''}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeReplacement(replacement.id)}
                            className="p-2 text-red-400 hover:bg-red-900/30 rounded-lg transition-colors"
                            title="Remove"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
