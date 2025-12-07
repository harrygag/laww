export interface Case {
  id: string;
  userId: string;
  name: string;
  caseNumber: string;
  type: CaseType;
  status: CaseStatus;
  incidentDate: Date;
  solDeadline: Date;
  createdAt: Date;
  updatedAt: Date;

  // Optional fields
  client?: string;
  description?: string;
  themeColor?: string;
  outlookContacts?: string[];

  // Legacy fields for backward compatibility
  courtDocket?: string;
  caseType?: string;
  plaintiff?: string;
  defendant?: string;
  jurisdiction?: string;
  assignedAttorney?: string;
  dateCreated?: Date;
  dateModified?: Date;
}

export type CaseType =
  | 'dog_bite'
  | 'slip_fall'
  | 'auto_accident'
  | 'premises'
  | 'medical_malpractice'
  | 'product_liability'
  | 'other'
  // Legacy types
  | 'Personal Injury'
  | 'Contract Dispute'
  | 'Employment Law'
  | 'Real Estate'
  | 'Criminal Defense'
  | 'Family Law'
  | 'Intellectual Property'
  | 'Business Law'
  | 'Other';

export type CaseStatus =
  | 'intake'
  | 'active'
  | 'discovery'
  | 'mediation'
  | 'trial_prep'
  | 'trial'
  | 'settled'
  | 'closed'
  // Legacy statuses
  | 'Active'
  | 'Draft'
  | 'Closed';

export interface CaseParty {
  id: string;
  caseId: string;
  type: 'plaintiff' | 'defendant' | 'witness' | 'expert' | 'attorney' | 'insurance';
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  notes?: string;
}

export interface CaseDamage {
  id: string;
  caseId: string;
  category: 'medical' | 'property' | 'lost_wages' | 'pain_suffering' | 'punitive' | 'other';
  description: string;
  amount: number;
  notes?: string;
}

export interface CaseTimeline {
  id: string;
  caseId: string;
  date: Date;
  event: string;
  category: 'incident' | 'filing' | 'discovery' | 'motion' | 'hearing' | 'settlement' | 'trial' | 'other';
  description?: string;
}

// Legacy types for backward compatibility
export interface CaseFilters {
  status?: CaseStatus;
  type?: CaseType;
  caseType?: CaseType;
  search?: string;
  dateFrom?: Date;
  dateTo?: Date;
}

export interface CaseSort {
  field: 'name' | 'caseNumber' | 'createdAt' | 'updatedAt' | 'status' | 'type';
  direction: 'asc' | 'desc';
}

export interface CreateCaseData {
  name: string;
  caseNumber?: string;
  type?: CaseType;
  status?: CaseStatus;
  description?: string;
  plaintiff?: string;
  defendant?: string;
  jurisdiction?: string;
  assignedAttorney?: string;
  caseType?: CaseType;
  courtDocket?: string;
}


// Legacy workflow types
export interface WorkflowExecution {
  id: string;
  workflowId: string;
  workflowType?: string;
  caseId: string;
  status: WorkflowStatus;
  input: Record<string, any>;
  output?: string;
  factCheck?: FactCheckResult;
  createdAt: Date;
  completedAt?: Date;
  executedAt?: Date;
  executionTime?: number;
  error?: string;
}

export type WorkflowStatus = 'pending' | 'running' | 'completed' | 'failed' | 'approved' | 'revision_needed';

export interface FactCheckResult {
  status: 'APPROVED' | 'REVISION_NEEDED';
  verified_facts?: string[];
  verified_citations?: string[];
  issues?: Array<{
    type: string;
    description: string;
    severity: 'high' | 'medium' | 'low';
  }>;
  confidence: number;
}

export type FactCheckerStatus = 'pending' | 'approved' | 'revision_needed';

// Re-export Document type for legacy imports
export type { Document } from './document';
