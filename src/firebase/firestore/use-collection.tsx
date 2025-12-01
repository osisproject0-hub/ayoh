
"use client";

import { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy, limit, Query } from 'firebase/firestore';
import { getFirebase } from '..';

export function useCollection<T>(collectionName: string, initialOrderBy?: [string, 'asc' | 'desc'], queryLimit?: number) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const { db } = getFirebase();

  useEffect(() => {
    let q: Query;
    const collRef = collection(db, collectionName);
    
    if (initialOrderBy) {
        q = query(collRef, orderBy(initialOrderBy[0], initialOrderBy[1]));
    } else {
        q = query(collRef);
    }
    
    if (queryLimit) {
        q = query(q, limit(queryLimit));
    }

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const items: T[] = [];
      snapshot.forEach((doc) => {
        items.push({ id: doc.id, ...doc.data() } as unknown as T);
      });
      setData(items);
      setLoading(false);
    }, (error) => {
        console.error(`Error fetching collection ${collectionName}:`, error);
        setLoading(false);
    });

    return () => unsubscribe();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [collectionName, db, queryLimit]);
  
  // This allows manual updates to the collection data from the component
  const customSetData = (newData: T[] | ((prevData: T[]) => T[])) => {
    setData(newData);
  };

  return { data, loading, setData: customSetData };
}
