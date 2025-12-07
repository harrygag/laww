import { storage, db } from './firebase';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { collection, addDoc, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { Document, DocumentCategory } from '../types';

interface UploadDocumentParams {
  file: File;
  caseId: string;
  category: DocumentCategory;
  userId: string;
}

export const uploadDocument = async ({
  file,
  caseId,
  category,
  userId,
}: UploadDocumentParams): Promise<Document> => {
  // Create storage path: cases/{caseId}/documents/{timestamp}_{filename}
  const timestamp = Date.now();
  const sanitizedFileName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
  const storagePath = `cases/${caseId}/documents/${timestamp}_${sanitizedFileName}`;

  // Upload file to Firebase Storage
  const storageRef = ref(storage, storagePath);
  await uploadBytes(storageRef, file);

  // Create document record in Firestore
  const documentData: Omit<Document, 'id'> = {
    caseId,
    name: file.name,
    category,
    storagePath,
    fileSize: file.size,
    uploadedAt: new Date(),
    uploadedBy: userId,
  };

  const docRef = await addDoc(collection(db, 'documents'), documentData);

  return {
    id: docRef.id,
    ...documentData,
  };
};

export const deleteDocument = async (document: Document): Promise<void> => {
  // Delete from Storage
  const storageRef = ref(storage, document.storagePath);
  await deleteObject(storageRef);

  // Delete from Firestore
  await deleteDoc(doc(db, 'documents', document.id));
};

export const getDocumentURL = async (document: Document): Promise<string> => {
  const storageRef = ref(storage, document.storagePath);
  return getDownloadURL(storageRef);
};

export const updateDocumentMetadata = async (
  documentId: string,
  updates: {
    name?: string;
    category?: DocumentCategory;
    extractedText?: string;
    pageCount?: number;
  }
): Promise<void> => {
  await updateDoc(doc(db, 'documents', documentId), updates);
};

// Helper to extract text from uploaded documents
export const extractTextFromDocument = async (file: File): Promise<string> => {
  // This would call a Cloud Function that uses OCR or PDF parsing
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(
    'https://us-central1-laww-aecab.cloudfunctions.net/extract_text',
    {
      method: 'POST',
      body: formData,
    }
  );

  if (!response.ok) {
    throw new Error(`Text extraction failed: ${response.statusText}`);
  }

  const result = await response.json();
  return result.text || '';
};
