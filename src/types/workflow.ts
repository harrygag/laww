export interface Workflow {
  id: string;
  caseId: string;
  userId: string;
  type: WorkflowType;
  input: Record<string, any>;
  output: string;
  factCheck: FactCheckResult;
  status: WorkflowStatus;
  executionMethod: 'anthropic' | 'gumloop';
  executionTime: number;
  createdAt: Date;
}

export type WorkflowType =
  | 'letter-drafting'
  | 'email-composer'
  | 'calendar-scheduling'
  | 'depo-prep'
  | 'discovery-drafting'
  | 'claim-analysis'
  | 'medical-records'
  | 'mediation-position'
  | 'case-intake';

export type WorkflowStatus = 'pending' | 'approved' | 'revision_needed';

export interface FactCheckResult {
  status: 'APPROVED' | 'REVISION_NEEDED';
  verified_facts?: string[];
  verified_citations?: string[];
  issues?: FactCheckIssue[];
  confidence: number;
}

export interface FactCheckIssue {
  type: string;
  description: string;
  severity: 'high' | 'medium' | 'low';
}
