
"use client";

import React, { createContext, useState, useEffect, ReactNode, useContext } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import { getFirebase } from '@/lib/firebase';
import { doc, getDoc, DocumentData } from 'firebase/firestore';

interface UserProfile extends User {
  role?: 'admin' | 'teacher' | 'student';
}

interface AuthContextType {
  user: UserProfile | null;
  loading: boolean;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const { auth, db } = getFirebase();
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const userDocRef = doc(db, "users", firebaseUser.uid);
        try {
          const userDocSnap = await getDoc(userDocRef);

          if (userDocSnap.exists()) {
            const userProfileData = userDocSnap.data() as DocumentData;
            setUser({
              ...firebaseUser,
              uid: firebaseUser.uid, // ensure uid is passed
              role: userProfileData.role,
            });
          } else {
            // User exists in Auth but not in Firestore 'users' collection.
            // This could be a new user from sign-up or an anomaly. Default to student.
            setUser({ ...firebaseUser, uid: firebaseUser.uid, role: 'student' });
          }
        } catch (error) {
            console.error("Error fetching user role:", error);
            // If there's an error fetching the role, treat as a regular user
            setUser({ ...firebaseUser, uid: firebaseUser.uid, role: 'student' });
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
      return (
        <div className="flex flex-col h-screen bg-background">
            <div className="flex items-center justify-center h-full">
                <div className="flex flex-col items-center gap-4">
                    <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-primary"></div>
                    <p className="text-muted-foreground">Memuat Aplikasi...</p>
                </div>
            </div>
        </div>
      );
  }

  return (
    <AuthContext.Provider value={{ user, loading }}>
      {children}
    </AuthContext.Provider>
  );
}
