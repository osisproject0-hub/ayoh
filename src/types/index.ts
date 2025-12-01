import type { Timestamp } from 'firebase/firestore';

export interface NewsArticle {
  id: string;
  title: string;
  content: string;
  imageUrl: string;
  authorId?: string;
  createdAt: Timestamp;
  status: 'Published' | 'Draft';
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  authorId?: string;
  createdAt: Timestamp;
  status: 'Active' | 'Archived';
}

export interface Event {
    id: string;
    name: string;
    description: string;
    startDate: Timestamp;
    endDate?: Timestamp;
    location: string;
    type: 'Academic' | 'General';
}

export interface SchoolProfile {
    visi: string;
    misi: string;
    sejarah: string;
}

export interface Achievement {
    id: string;
    title: string;
    winnerName: string;
    category: string;
    level: 'School' | 'District' | 'Province' | 'National' | 'International';
    date: Timestamp;
    proofUrl: string;
}

export interface Registration {
  id: string;
  fullName: string;
  previousSchool: string;
  parentName: string;
  contact: string;
  registrationDate: Timestamp;
  status: 'Menunggu Verifikasi' | 'Berkas Diterima' | 'Verifikasi Ulang' | 'Lulus Seleksi' | 'Tidak Lulus Seleksi';
  formPayload: object;
}

export interface LearningMaterial {
  id: string;
  subject: string;
  chapter: string;
  title: string;
  fileUrl: string;
  uploaderId: string;
  createdAt: Timestamp;
  updatedAt?: Timestamp;
}

    