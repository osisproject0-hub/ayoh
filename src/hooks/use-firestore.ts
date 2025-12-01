"use client";

import { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy, Query, doc, getDoc, DocumentReference, where, limit, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';


export function useCollection<T>(collectionName: string, initialOrderBy?: [string, 'asc' | 'desc'], queryLimit?: number) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let q: Query;
    const collRef = collection(db, collectionName);
    
    let effectiveOrderBy = initialOrderBy;

    // Default sorting for specific collections if not provided
    if (!effectiveOrderBy) {
        if (collectionName === 'news' || collectionName === 'announcements' || collectionName === 'learningMaterials') {
            effectiveOrderBy = ['createdAt', 'desc'];
        }
    }

    if (collectionName === 'events') {
        // Special case for events: only show upcoming events on public pages
        q = query(collRef, where('startDate', '>=', Timestamp.now()), orderBy('startDate', 'asc'));
    } else if (effectiveOrderBy) {
        q = query(collRef, orderBy(effectiveOrderBy[0], effectiveOrderBy[1]));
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
  }, [collectionName, queryLimit]);
  
  const customSetData = (newData: T[] | ((prevData: T[]) => T[])) => {
    setData(newData);
  };

  return { data, loading, setData: customSetData };
}


export function useDocument<T>(collectionName: string, docId: string) {
    const [data, setData] = useState<T | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!docId) {
            setLoading(false);
            return;
        };

        const docRef = doc(db, collectionName, docId) as DocumentReference<T>;
        
        const unsubscribe = onSnapshot(docRef, (doc) => {
            if (doc.exists()) {
                setData({ id: doc.id, ...doc.data() } as T);
            } else {
                console.warn(`Document with id ${docId} not found in collection ${collectionName}`);
                setData(null);
            }
            setLoading(false);
        }, (error) => {
            console.error(`Error fetching document ${collectionName}/${docId}:`, error);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [collectionName, docId]);

    return { data, loading };
}
