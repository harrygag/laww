export interface EditorState {
  content: string;
  originalContent: string;
  hasUnsavedChanges: boolean;
  isOfflineMode: boolean;
  documentId?: string;
  documentName?: string;
}

export interface Redaction {
  id: string;
  start: number;
  end: number;
  originalText: string;
  replacementText: string;
  type: PHIType;
}

export type PHIType =
  | 'ssn'
  | 'dob'
  | 'mrn'
  | 'phone'
  | 'address'
  | 'email'
  | 'name'
  | 'insurance_id'
  | 'account'
  | 'other';
