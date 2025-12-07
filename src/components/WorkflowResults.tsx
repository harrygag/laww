import { useState, useEffect } from 'react';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '../config/firebase';
import { WorkflowExecution, WorkflowStatus } from '../types/case';

interface WorkflowResultsProps {
  caseId: string;
}

export default function WorkflowResults({ caseId }: WorkflowResultsProps) {
  const [workflows, setWorkflows] = useState<WorkflowExecution[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedWorkflow, setSelectedWorkflow] = useState<WorkflowExecution | null>(null);

  useEffect(() => {
    const q = query(
      collection(db, `cases/${caseId}/workflows`),
      orderBy('executedAt', 'desc')
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const workflowsData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as WorkflowExecution[];

        setWorkflows(workflowsData);
        setLoading(false);
      },
      (err) => {
        console.error('Error loading workflows:', err);
        setError(err.message || 'Failed to load workflow results');
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [caseId]);

  const formatDate = (timestamp: any) => {
    if (!timestamp) return 'N/A';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  };

  const getStatusColor = (status: WorkflowStatus) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
      case 'running':
        return 'bg-yellow-100 text-yellow-800';
      case 'pending':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getFactCheckerColor = (status?: 'APPROVED' | 'REVISION_NEEDED') => {
    switch (status) {
      case 'APPROVED':
        return 'bg-green-100 text-green-800';
      case 'REVISION_NEEDED':
        return 'bg-orange-100 text-orange-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getWorkflowName = (workflowType: string): string => {
    const names: Record<string, string> = {
      'demand-letter': 'Demand Letter',
      'complaint': 'Legal Complaint',
      'discovery': 'Discovery Request',
      'motion': 'Motion to Dismiss',
      'settlement': 'Settlement Agreement',
      'deposition-prep': 'Deposition Prep',
      'evidence-analysis': 'Evidence Analysis',
      'case-brief': 'Case Brief',
      'legal-research': 'Legal Research',
    };
    return names[workflowType] || workflowType;
  };

  if (loading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="bg-white border border-gray-200 rounded-lg p-4 animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-1/3 mb-2"></div>
            <div className="h-3 bg-gray-200 rounded w-1/2"></div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
        {error}
      </div>
    );
  }

  if (workflows.length === 0) {
    return (
      <div className="bg-white border border-gray-200 rounded-lg p-8 text-center">
        <svg
          className="mx-auto h-12 w-12 text-gray-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M13 10V3L4 14h7v7l9-11h-7z"
          />
        </svg>
        <h3 className="mt-2 text-sm font-medium text-gray-900">No workflow results</h3>
        <p className="mt-1 text-sm text-gray-500">
          Execute a workflow to see results here
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-gray-900">Workflow History</h3>

      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Workflow
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Executed
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Fact Check
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Time
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {workflows.map((workflow) => (
                <tr key={workflow.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {getWorkflowName(workflow.workflowType || workflow.workflowId)}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-500">
                      {formatDate(workflow.executedAt)}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(
                        workflow.status
                      )}`}
                    >
                      {workflow.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {workflow.factCheck && (
                      <span
                        className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getFactCheckerColor(
                          workflow.factCheck.status
                        )}`}
                      >
                        {workflow.factCheck.status}
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {workflow.executionTime
                      ? `${(workflow.executionTime / 1000).toFixed(2)}s`
                      : 'N/A'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <button
                      onClick={() => setSelectedWorkflow(workflow)}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      View Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Modal */}
      {selectedWorkflow && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex min-h-screen items-center justify-center p-4">
            {/* Backdrop */}
            <div
              className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
              onClick={() => setSelectedWorkflow(null)}
            />

            {/* Modal */}
            <div className="relative bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 z-10">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold text-gray-900">
                    {getWorkflowName(selectedWorkflow.workflowType || selectedWorkflow.workflowId)} - Results
                  </h2>
                  <button
                    onClick={() => setSelectedWorkflow(null)}
                    className="text-gray-400 hover:text-gray-500"
                  >
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                </div>
              </div>

              <div className="p-6 space-y-4">
                {/* Metadata */}
                <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg">
                  <div>
                    <span className="text-sm font-medium text-gray-500">Executed:</span>
                    <p className="text-sm text-gray-900">{formatDate(selectedWorkflow.executedAt)}</p>
                  </div>
                  <div>
                    <span className="text-sm font-medium text-gray-500">Status:</span>
                    <p>
                      <span
                        className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(
                          selectedWorkflow.status
                        )}`}
                      >
                        {selectedWorkflow.status}
                      </span>
                    </p>
                  </div>
                  <div>
                    <span className="text-sm font-medium text-gray-500">Execution Time:</span>
                    <p className="text-sm text-gray-900">
                      {selectedWorkflow.executionTime
                        ? `${(selectedWorkflow.executionTime / 1000).toFixed(2)}s`
                        : 'N/A'}
                    </p>
                  </div>
                  {selectedWorkflow.factCheck && (
                    <div>
                      <span className="text-sm font-medium text-gray-500">Fact Checker:</span>
                      <p>
                        <span
                          className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getFactCheckerColor(
                            selectedWorkflow.factCheck.status
                          )}`}
                        >
                          {selectedWorkflow.factCheck.status}
                        </span>
                      </p>
                    </div>
                  )}
                </div>

                {/* Inputs */}
                <div>
                  <h3 className="text-sm font-medium text-gray-900 mb-2">Inputs:</h3>
                  <pre className="bg-gray-50 p-4 rounded-lg text-xs overflow-x-auto">
                    {JSON.stringify(selectedWorkflow.input, null, 2)}
                  </pre>
                </div>

                {/* Output */}
                <div>
                  <h3 className="text-sm font-medium text-gray-900 mb-2">Output:</h3>
                  <div className="bg-gray-50 p-4 rounded-lg max-h-96 overflow-y-auto">
                    <pre className="text-xs whitespace-pre-wrap">
                      {typeof selectedWorkflow.output === 'string'
                        ? selectedWorkflow.output
                        : JSON.stringify(selectedWorkflow.output, null, 2)}
                    </pre>
                  </div>
                </div>

                {/* Fact Checker Issues */}
                {selectedWorkflow.factCheck?.issues && selectedWorkflow.factCheck.issues.length > 0 && (
                  <div>
                    <h3 className="text-sm font-medium text-gray-900 mb-2">Fact Checker Issues:</h3>
                    <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg space-y-2">
                      {selectedWorkflow.factCheck.issues.map((issue, idx) => (
                        <div key={idx} className="text-sm">
                          <span className="font-medium">{issue.type}:</span> {issue.description}
                          <span className={`ml-2 text-xs ${issue.severity === 'high' ? 'text-red-600' : issue.severity === 'medium' ? 'text-yellow-600' : 'text-blue-600'}`}>
                            ({issue.severity})
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Error */}
                {selectedWorkflow.error && (
                  <div>
                    <h3 className="text-sm font-medium text-gray-900 mb-2">Error:</h3>
                    <div className="bg-red-50 border border-red-200 p-4 rounded-lg">
                      <p className="text-sm text-red-700">{selectedWorkflow.error}</p>
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                  <button
                    onClick={() => setSelectedWorkflow(null)}
                    className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    Close
                  </button>
                  <button
                    onClick={() => {
                      // Export as JSON
                      const dataStr = JSON.stringify(selectedWorkflow, null, 2);
                      const dataBlob = new Blob([dataStr], { type: 'application/json' });
                      const url = URL.createObjectURL(dataBlob);
                      const link = document.createElement('a');
                      link.href = url;
                      link.download = `workflow-${selectedWorkflow.id}.json`;
                      link.click();
                      URL.revokeObjectURL(url);
                    }}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    Download JSON
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
