import { useState, useEffect } from 'react';
import { doc, onSnapshot, updateDoc, deleteDoc, collection, query, orderBy } from 'firebase/firestore';
import { ref, deleteObject } from 'firebase/storage';
import { db, storage } from '../config/firebase';
import { useNavigate } from 'react-router-dom';
import { Case, CaseStatus, Document } from '../types/case';
import DocumentUpload from './DocumentUpload';
import WorkflowExecutor from './WorkflowExecutor';
import WorkflowResults from './WorkflowResults';

interface CaseDetailViewProps {
  caseId: string;
}

type TabType = 'overview' | 'documents' | 'workflows' | 'activity';

export default function CaseDetailView({ caseId }: CaseDetailViewProps) {
  const navigate = useNavigate();
  const [caseData, setCaseData] = useState<Case | null>(null);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    // Load case data
    const unsubscribeCase = onSnapshot(
      doc(db, 'cases', caseId),
      (snapshot) => {
        if (snapshot.exists()) {
          setCaseData({ id: snapshot.id, ...snapshot.data() } as Case);
          setLoading(false);
        } else {
          setError('Case not found');
          setLoading(false);
        }
      },
      (err) => {
        console.error('Error loading case:', err);
        setError(err.message || 'Failed to load case');
        setLoading(false);
      }
    );

    // Load documents
    const documentsQuery = query(
      collection(db, `cases/${caseId}/documents`),
      orderBy('uploadedAt', 'desc')
    );

    const unsubscribeDocuments = onSnapshot(
      documentsQuery,
      (snapshot) => {
        const docsData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Document[];
        setDocuments(docsData);
      },
      (err) => {
        console.error('Error loading documents:', err);
      }
    );

    return () => {
      unsubscribeCase();
      unsubscribeDocuments();
    };
  }, [caseId]);

  const handleStatusChange = async (newStatus: CaseStatus) => {
    if (!caseData) return;

    try {
      await updateDoc(doc(db, 'cases', caseId), {
        status: newStatus,
        dateModified: new Date(),
      });
    } catch (err: any) {
      console.error('Error updating status:', err);
      alert('Failed to update case status');
    }
  };

  const handleDeleteCase = async () => {
    try {
      // Delete all documents in storage
      for (const document of documents) {
        try {
          const storageRef = ref(storage, document.fileUrl);
          await deleteObject(storageRef);
        } catch (err) {
          console.error('Error deleting document:', err);
        }
      }

      // Delete case document
      await deleteDoc(doc(db, 'cases', caseId));

      // Navigate back to dashboard
      navigate('/dashboard');
    } catch (err: any) {
      console.error('Error deleting case:', err);
      alert('Failed to delete case');
    }
  };

  const handleDeleteDocument = async (document: Document) => {
    if (!confirm(`Delete "${document.name}"?`)) return;

    try {
      // Delete from storage
      const storageRef = ref(storage, document.fileUrl);
      await deleteObject(storageRef);

      // Delete from Firestore
      await deleteDoc(doc(db, `cases/${caseId}/documents`, document.id));
    } catch (err: any) {
      console.error('Error deleting document:', err);
      alert('Failed to delete document');
    }
  };

  const formatDate = (timestamp: any) => {
    if (!timestamp) return 'N/A';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(date);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  if (loading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-8 bg-gray-200 rounded w-1/3"></div>
        <div className="h-4 bg-gray-200 rounded w-1/2"></div>
        <div className="h-64 bg-gray-200 rounded"></div>
      </div>
    );
  }

  if (error || !caseData) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
        {error || 'Case not found'}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{caseData.name}</h1>
            {caseData.courtDocket && (
              <p className="text-sm text-gray-500 mt-1">Docket: {caseData.courtDocket}</p>
            )}
          </div>
          <div className="flex gap-2">
            <select
              value={caseData.status}
              onChange={(e) => handleStatusChange(e.target.value as CaseStatus)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
            >
              <option value="Draft">Draft</option>
              <option value="Active">Active</option>
              <option value="Closed">Closed</option>
            </select>
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="px-3 py-2 text-red-600 border border-red-300 rounded-lg hover:bg-red-50 text-sm"
            >
              Delete
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            {[
              { id: 'overview', label: 'Overview' },
              { id: 'documents', label: 'Documents', count: documents.length },
              { id: 'workflows', label: 'Workflows' },
              { id: 'activity', label: 'Activity' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as TabType)}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.label}
                {tab.count !== undefined && (
                  <span className="ml-2 py-0.5 px-2 rounded-full bg-gray-100 text-gray-600 text-xs">
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Case Information</h2>
          <dl className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <dt className="text-sm font-medium text-gray-500">Case Type</dt>
              <dd className="mt-1 text-sm text-gray-900">{caseData.caseType}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Status</dt>
              <dd className="mt-1 text-sm text-gray-900">{caseData.status}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Plaintiff</dt>
              <dd className="mt-1 text-sm text-gray-900">{caseData.plaintiff}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Defendant</dt>
              <dd className="mt-1 text-sm text-gray-900">{caseData.defendant}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Jurisdiction</dt>
              <dd className="mt-1 text-sm text-gray-900">{caseData.jurisdiction}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Assigned Attorney</dt>
              <dd className="mt-1 text-sm text-gray-900">{caseData.assignedAttorney}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Date Created</dt>
              <dd className="mt-1 text-sm text-gray-900">{formatDate(caseData.dateCreated)}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Last Modified</dt>
              <dd className="mt-1 text-sm text-gray-900">{formatDate(caseData.dateModified)}</dd>
            </div>
            <div className="md:col-span-2">
              <dt className="text-sm font-medium text-gray-500">Description</dt>
              <dd className="mt-1 text-sm text-gray-900">{caseData.description}</dd>
            </div>
          </dl>
        </div>
      )}

      {activeTab === 'documents' && (
        <div className="space-y-6">
          <DocumentUpload caseId={caseId} />

          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Uploaded Documents ({documents.length})
            </h3>
            {documents.length === 0 ? (
              <p className="text-sm text-gray-500">No documents uploaded yet.</p>
            ) : (
              <div className="space-y-2">
                {documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100"
                  >
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <svg
                        className="w-8 h-8 text-gray-400 flex-shrink-0"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"
                        />
                      </svg>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">{doc.name}</p>
                        <p className="text-xs text-gray-500">
                          {doc.category} • {formatFileSize(doc.fileSize)} • {formatDate(doc.uploadedAt)}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2 ml-4">
                      <a
                        href={doc.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1 text-sm text-blue-600 hover:text-blue-800"
                      >
                        View
                      </a>
                      <button
                        onClick={() => handleDeleteDocument(doc)}
                        className="px-3 py-1 text-sm text-red-600 hover:text-red-800"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'workflows' && (
        <div className="space-y-6">
          <WorkflowExecutor caseId={caseId} />
          <WorkflowResults caseId={caseId} />
        </div>
      )}

      {activeTab === 'activity' && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Activity Log</h3>
          <p className="text-sm text-gray-500">Activity tracking coming soon...</p>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex min-h-screen items-center justify-center p-4">
            <div
              className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
              onClick={() => setShowDeleteConfirm(false)}
            />
            <div className="relative bg-white rounded-lg shadow-xl max-w-md w-full p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Delete Case?</h3>
              <p className="text-sm text-gray-600 mb-6">
                Are you sure you want to delete this case? This will delete all associated documents and workflow results. This action cannot be undone.
              </p>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteCase}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                >
                  Delete Case
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
