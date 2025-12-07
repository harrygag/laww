import { db } from './firebase';
import { collection, addDoc } from 'firebase/firestore';
import { WorkflowType, Workflow } from '../types';
import { Document } from '../types';

interface AnthropicRequest {
  toolType: WorkflowType;
  input: Record<string, any>;
  documents: Document[];
  caseId: string;
  userId: string;
}

interface AnthropicResponse {
  output: string;
  factCheck: {
    status: 'APPROVED' | 'REVISION_NEEDED';
    verified_facts?: string[];
    verified_citations?: string[];
    issues?: Array<{
      type: string;
      description: string;
      severity: 'high' | 'medium' | 'low';
    }>;
    confidence: number;
  };
  executionTime: number;
}

export const runWorkflow = async (request: AnthropicRequest): Promise<Workflow> => {
  const startTime = Date.now();

  // Call Firebase Cloud Function to execute Anthropic workflow
  const response = await fetch(
    'https://us-central1-laww-aecab.cloudfunctions.net/run_workflow',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        toolType: request.toolType,
        input: request.input,
        documents: request.documents,
        caseId: request.caseId,
        userId: request.userId,
      }),
    }
  );

  if (!response.ok) {
    throw new Error(`Workflow execution failed: ${response.statusText}`);
  }

  const result: AnthropicResponse = await response.json();

  // Save workflow result to Firestore
  const workflowData: Omit<Workflow, 'id'> = {
    caseId: request.caseId,
    userId: request.userId,
    type: request.toolType,
    input: request.input,
    output: result.output,
    factCheck: result.factCheck,
    status: result.factCheck.status === 'APPROVED' ? 'approved' : 'revision_needed',
    executionMethod: 'anthropic',
    executionTime: Date.now() - startTime,
    createdAt: new Date(),
  };

  const docRef = await addDoc(collection(db, 'workflows'), workflowData);

  return {
    id: docRef.id,
    ...workflowData,
  };
};

// These workflows use Anthropic in-app
export const IN_APP_AI_WORKFLOWS: WorkflowType[] = [
  'letter-drafting',
  'email-composer',
  'depo-prep',
  'discovery-drafting',
  'claim-analysis',
  'medical-records',
  'mediation-position',
  'case-intake',
];

// Only calendar scheduling uses Gumloop
export const GUMLOOP_WORKFLOWS: WorkflowType[] = ['calendar-scheduling'];
