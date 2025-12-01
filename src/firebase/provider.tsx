
"use client";

import React, { createContext, useContext } from 'react';
import { getFirebase, FirebaseInstances } from './index';

const FirebaseContext = createContext<FirebaseInstances | null>(null);

export function FirebaseProvider({ children }: { children: React.ReactNode }) {
  const instances = getFirebase();
  return (
    <FirebaseContext.Provider value={instances}>
      {children}
    </FirebaseContext.Provider>
  );
}

export const useFirebase = () => {
  const context = useContext(FirebaseContext);
  if (!context) {
    throw new Error('useFirebase must be used within a FirebaseProvider');
  }
  return context;
};
