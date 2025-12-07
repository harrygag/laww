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
}

export type CaseType =
  | 'dog_bite'
  | 'slip_fall'
  | 'auto_accident'
  | 'premises'
  | 'medical_malpractice'
  | 'product_liability'
  | 'other';

export type CaseStatus =
  | 'intake'
  | 'active'
  | 'discovery'
  | 'mediation'
  | 'trial_prep'
  | 'trial'
  | 'settled'
  | 'closed';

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
