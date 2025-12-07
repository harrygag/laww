/**
 * Utility to create Firestore profile for existing auth users
 * Run this in browser console if a user exists in Auth but not in Firestore
 */

import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../config/firebase';

export async function createMissingUserProfile() {
  const user = auth.currentUser;

  if (!user) {
    console.error('No user is currently logged in');
    return;
  }

  try {
    // Create Firestore user document
    await setDoc(doc(db, 'users', user.uid), {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName || 'User',
      photoURL: user.photoURL || null,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    console.log('✅ User profile created successfully for:', user.uid);
    console.log('Please refresh the page');
    return true;
  } catch (error) {
    console.error('❌ Failed to create user profile:', error);
    return false;
  }
}

// Make it available globally in console
if (typeof window !== 'undefined') {
  (window as any).createMissingUserProfile = createMissingUserProfile;
}
