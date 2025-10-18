
'use client';
    
import {
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc as fbDeleteDoc,
  CollectionReference,
  DocumentReference,
  SetOptions,
  getDocs,
  writeBatch,
  Query,
} from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import {FirestorePermissionError} from '@/firebase/errors';

/**
 * Initiates a setDoc operation for a document reference.
 * Does NOT await the write operation internally.
 */
export function setDocumentNonBlocking(docRef: DocumentReference, data: any, options?: SetOptions) {
  const promise = setDoc(docRef, data, { ...options });
  promise.catch(error => {
    errorEmitter.emit(
      'permission-error',
      new FirestorePermissionError({
        path: docRef.path,
        operation: options && 'merge' in options ? 'update' : 'create',
        requestResourceData: data,
      })
    )
  })
  // Execution continues immediately
}


/**
 * Initiates an addDoc operation for a collection reference.
 * Does NOT await the write operation internally.
 * Returns the Promise for the new doc ref, but typically not awaited by caller.
 */
export function addDocumentNonBlocking(colRef: CollectionReference, data: any) {
  const promise = addDoc(colRef, data)
    .catch(error => {
      errorEmitter.emit(
        'permission-error',
        new FirestorePermissionError({
          path: colRef.path,
          operation: 'create',
          requestResourceData: data,
        })
      )
    });
  return promise;
}


/**
 * Initiates an updateDoc operation for a document reference.
 * Does NOT await the write operation internally.
 */
export function updateDocumentNonBlocking(docRef: DocumentReference, data: any) {
  return updateDoc(docRef, data)
    .catch(error => {
      errorEmitter.emit(
        'permission-error',
        new FirestorePermissionError({
          path: docRef.path,
          operation: 'update',
          requestResourceData: data,
        })
      )
      // Re-throw the error so the caller's .catch block can handle it
      throw error;
    });
}


/**
 * Initiates a deleteDoc operation for a document reference.
 * This is a non-awaited operation that propagates contextual errors.
 */
export function deleteDocumentNonBlocking(docRef: DocumentReference) {
  fbDeleteDoc(docRef)
    .catch(error => {
      const permissionError = new FirestorePermissionError({
          path: docRef.path,
          operation: 'delete',
        });
      // Emit the contextual error globally.
      errorEmitter.emit('permission-error', permissionError);
      // We don't re-throw here so the app doesn't crash,
      // but the error is now visible in the dev overlay.
    });
}

/**
 * Deletes all documents in a collection that match a query.
 * This function performs the deletion in batches.
 */
export async function deleteCollectionByQueryNonBlocking(query: Query) {
    const snapshot = await getDocs(query);
    const db = query.firestore;
    const batch = writeBatch(db);
    
    snapshot.docs.forEach((doc) => {
        batch.delete(doc.ref);
    });

    await batch.commit();
}
