"use client";

import { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy, Query } from 'firebase/firestore';
import { db } from '@/lib/firebase';

export function useCollection<T>(collectionName: string) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let q: Query;
    if (collectionName === 'news' || collectionName === 'announcements') {
        q = query(collection(db, collectionName), orderBy('createdAt', 'desc'));
    } else {
        q = collection(db, collectionName);
    }
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const items: T[] = [];
      snapshot.forEach((doc) => {
        items.push({ id: doc.id, ...doc.data() } as unknown as T);
      });
      setData(items);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [collectionName]);

  return { data, loading };
}
