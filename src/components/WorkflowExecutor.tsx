import { useState, FormEvent } from 'react';
import { collection, addDoc, Timestamp } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../hooks/useAuth';

interface WorkflowExecutorProps {
  caseId: string;
  onSuccess?: () => void;
}

const WORKFLOW_TYPES = [
  { id: 'demand-letter', name: 'Demand Letter Generator' },
  { id: 'complaint', name: 'Legal Complaint Writer' },
  { id: 'discovery', name: 'Discovery Request Generator' },
  { id: 'motion', name: 'Motion to Dismiss Writer' },
  { id: 'settlement', name: 'Settlement Agreement Writer' },
  { id: 'deposition-prep', name: 'Deposition Prep Questions' },
  { id: 'evidence-analysis', name: 'Evidence Analysis Report' },
  { id: 'case-brief', name: 'Case Brief Generator' },
  { id: 'legal-research', name: 'Legal Research Assistant' },
];

export default function WorkflowExecutor({ caseId, onSuccess }: WorkflowExecutorProps) {
  const { user } = useAuth();
  const [selectedWorkflow, setSelectedWorkflow] = useState(WORKFLOW_TYPES[0].id);
  const [workflowInputs, setWorkflowInputs] = useState<Record<string, string>>({
    context: '',
    additionalInfo: '',
  });
  const [executing, setExecuting] = useState(false);
  const [executionTime, setExecutionTime] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!user) {
      setError('You must be logged in to execute workflows');
      return;
    }

    setExecuting(true);
    setError(null);
    setSuccess(false);
    const startTime = Date.now();

    try {
      // Call Firebase Function to run workflow
      const response = await fetch(
        `https://us-central1-laww-aecab.cloudfunctions.net/run-legal-workflow`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            workflowType: selectedWorkflow,
            caseId,
            inputs: workflowInputs,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`Workflow execution failed: ${response.statusText}`);
      }

      const result = await response.json();
      const endTime = Date.now();
      const duration = endTime - startTime;

      // Save workflow execution to Firestore
      await addDoc(collection(db, `cases/${caseId}/workflows`), {
        workflowType: selectedWorkflow,
        executedAt: Timestamp.now(),
        inputs: workflowInputs,
        output: result,
        status: 'completed',
        executionTime: duration,
        factChecker: {
          status: 'PENDING',
        },
      });

      setExecutionTime(duration);
      setSuccess(true);

      // Reset form
      setWorkflowInputs({
        context: '',
        additionalInfo: '',
      });

      if (onSuccess) onSuccess();
    } catch (err: any) {
      console.error('Workflow execution error:', err);
      setError(err.message || 'Failed to execute workflow');

      // Save failed execution
      try {
        await addDoc(collection(db, `cases/${caseId}/workflows`), {
          workflowType: selectedWorkflow,
          executedAt: Timestamp.now(),
          inputs: workflowInputs,
          output: {},
          status: 'failed',
          error: err.message,
          executionTime: Date.now() - startTime,
        });
      } catch (saveErr) {
        console.error('Failed to save error log:', saveErr);
      }
    } finally {
      setExecuting(false);
    }
  };

  const getWorkflowDescription = (workflowId: string): string => {
    const descriptions: Record<string, string> = {
      'demand-letter': 'Generate a professional demand letter based on case facts',
      'complaint': 'Draft a legal complaint with all required sections',
      'discovery': 'Create discovery requests tailored to your case',
      'motion': 'Prepare a motion to dismiss with legal arguments',
      'settlement': 'Draft a comprehensive settlement agreement',
      'deposition-prep': 'Generate strategic deposition questions',
      'evidence-analysis': 'Analyze evidence and identify key points',
      'case-brief': 'Create a detailed case brief summary',
      'legal-research': 'Research relevant case law and statutes',
    };
    return descriptions[workflowId] || '';
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Execute Workflow</h3>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Workflow Selection */}
        <div>
          <label htmlFor="workflow" className="block text-sm font-medium text-gray-700 mb-2">
            Select Workflow
          </label>
          <select
            id="workflow"
            value={selectedWorkflow}
            onChange={(e) => setSelectedWorkflow(e.target.value)}
            disabled={executing}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {WORKFLOW_TYPES.map((workflow) => (
              <option key={workflow.id} value={workflow.id}>
                {workflow.name}
              </option>
            ))}
          </select>
          <p className="mt-1 text-xs text-gray-500">
            {getWorkflowDescription(selectedWorkflow)}
          </p>
        </div>

        {/* Context Input */}
        <div>
          <label htmlFor="context" className="block text-sm font-medium text-gray-700 mb-2">
            Context / Case Details
          </label>
          <textarea
            id="context"
            required
            value={workflowInputs.context}
            onChange={(e) =>
              setWorkflowInputs({ ...workflowInputs, context: e.target.value })
            }
            disabled={executing}
            rows={4}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Provide relevant case details, facts, and context..."
          />
        </div>

        {/* Additional Info */}
        <div>
          <label htmlFor="additionalInfo" className="block text-sm font-medium text-gray-700 mb-2">
            Additional Information (Optional)
          </label>
          <textarea
            id="additionalInfo"
            value={workflowInputs.additionalInfo}
            onChange={(e) =>
              setWorkflowInputs({ ...workflowInputs, additionalInfo: e.target.value })
            }
            disabled={executing}
            rows={2}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Any specific requirements or preferences..."
          />
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={executing}
          className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {executing ? (
            <>
              <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
              Executing...
            </>
          ) : (
            <>
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 10V3L4 14h7v7l9-11h-7z"
                />
              </svg>
              Run Workflow
            </>
          )}
        </button>

        {/* Success Message */}
        {success && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
              <span className="font-medium">Workflow executed successfully!</span>
            </div>
            {executionTime && (
              <p className="mt-1 text-sm">Execution time: {(executionTime / 1000).toFixed(2)}s</p>
            )}
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}
      </form>
    </div>
  );
}
