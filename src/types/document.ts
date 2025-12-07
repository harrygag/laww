export interface Document {
  id: string;
  caseId: string;
  name: string;
  category: DocumentCategory;
  storagePath: string;
  extractedText?: string;
  uploadedAt: Date;
  pageCount?: number;
  fileSize: number;
  uploadedBy?: string;

  // Legacy fields
  fileUrl?: string;
}

export type DocumentCategory =
  | 'medical_records'
  | 'depositions'
  | 'pleadings'
  | 'correspondence'
  | 'photos_evidence'
  | 'expert_reports'
  | 'discovery'
  | 'billing'
  | 'redacted'
  | 'other'
  | 'police_reports'
  | 'contracts'
  | 'evidence'
  // Legacy category names
  | 'Medical Records'
  | 'Discovery'
  | 'Police Report'
  | 'Contract'
  | 'Correspondence'
  | 'Evidence'
  | 'Court Filing'
  | 'Other';
