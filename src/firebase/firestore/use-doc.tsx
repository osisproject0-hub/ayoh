
"use client";

import { useState, useEffect } from 'react';
import { doc, onSnapshot as onDocSnapshot, DocumentReference } from 'firebase/firestore';
import { getFirebase } from '..';

export function useDoc<T>(collectionName: string, docId: string) {
    const [data, setData] = useState<T | null>(null);
    const [loading, setLoading] = useState(true);
    const { db } = getFirebase();

    useEffect(() => {
        if (!docId) {
            setLoading(false);
            setData(null);
            return;
        };
        const docRef = doc(db, collectionName, docId) as DocumentReference<T>;
        
        const unsubscribe = onDocSnapshot(docRef, (doc) => {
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
    }, [collectionName, docId, db]);

    return { data, loading };
}
