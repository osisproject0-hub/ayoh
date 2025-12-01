
import { Auth, getAuth } from 'firebase/auth';
import { Firestore, getFirestore } from 'firebase/firestore';
import { FirebaseStorage, getStorage } from 'firebase/storage';
import { app } from './config';

export { FirebaseProvider, useFirebase } from './provider';
export { useUser } from './auth/use-user';
export { useDoc } from './firestore/use-doc';
export { useCollection } from './firestore/use-collection';

export interface FirebaseInstances {
  auth: Auth;
  db: Firestore;
  storage: FirebaseStorage;
}

let firebaseInstances: FirebaseInstances | null = null;

export function getFirebase(): FirebaseInstances {
  if (!firebaseInstances) {
    const auth = getAuth(app);
    const db = getFirestore(app);
    const storage = getStorage(app);
    firebaseInstances = { auth, db, storage };
  }
  return firebaseInstances;
}
