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

  // Legacy fields for backward compatibility
  name?: string;
  group?: string;
  description?: string;
  version?: string;
  updated?: Date;
  inputs?: Record<string, any>;
  outputs?: any;
  samplePayload?: Record<string, any>;
  webhookPath?: string;
  icon?: string;
  gumloopWorkflowId?: string;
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

// Legacy types for backward compatibility
export interface Prompt {
  id: string;
  name: string;
  description: string;
  content: string;
  variables?: string[];
  category?: string;
  type?: string;
  version?: string;
  createdAt?: Date;
  updatedAt?: Date;
  workflowId?: string;
}

export type FilterGroup = string;
export type SortOption = string;

export interface WorkflowsData {
  workflows: Workflow[];
  total: number;
}

export interface PromptsData {
  prompts: Prompt[];
  total: number;
}
