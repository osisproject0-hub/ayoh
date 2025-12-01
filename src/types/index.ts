import type { Timestamp } from 'firebase/firestore';

export interface NewsArticle {
  id: string;
  title: string;
  content: string;
  imageUrl: string;
  createdAt: Timestamp;
  status: 'Published' | 'Draft';
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  createdAt: Timestamp;
  status: 'Active' | 'Archived';
}
