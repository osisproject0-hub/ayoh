
"use client";

import { useState, useEffect } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc, DocumentData } from 'firebase/firestore';
import { getFirebase } from '..';

interface UserProfile extends User {
  role?: 'admin' | 'teacher' | 'student';
}

export function useUser() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const { auth, db } = getFirebase();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const userDocRef = doc(db, "users", firebaseUser.uid);
        try {
          const userDocSnap = await getDoc(userDocRef);
          if (userDocSnap.exists()) {
            const userProfileData = userDocSnap.data() as DocumentData;
            setUser({
              ...firebaseUser,
              uid: firebaseUser.uid,
              role: userProfileData.role,
            });
          } else {
            // If user doc doesn't exist, default to student role
            setUser({ ...firebaseUser, uid: firebaseUser.uid, role: 'student' });
          }
        } catch (error) {
            console.error("Error fetching user role:", error);
            // Fallback to student role on error
            setUser({ ...firebaseUser, uid: firebaseUser.uid, role: 'student' });
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [auth, db]);

  return { user, loading };
}
