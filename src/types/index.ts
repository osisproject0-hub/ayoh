import type { Timestamp } from 'firebase/firestore';

export interface NewsArticle {
  id: string;
  title: string;
  content: string;
  imageUrl: string;
  authorId?: string;
  createdAt: Timestamp;
  updatedAt?: Timestamp;
  status: 'Published' | 'Draft';
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  authorId?: string;
  createdAt: Timestamp;
  updatedAt?: Timestamp;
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
    createdAt?: Timestamp;
    updatedAt?: Timestamp;
}

export interface SchoolProfile {
    id?: string;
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

export interface UploadedFile {
    id?: string;
    ijazahUrl?: string;
    kkUrl?: string;
    aktaUrl?: string;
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
  uploadedFiles?: UploadedFile;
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

export interface Assignment {
  id: string;
  title: string;
  description: string;
  subject: string;
  creatorId: string;
  dueDate: Timestamp;
  createdAt: Timestamp;
  updatedAt?: Timestamp;
}

export interface UserProfile {
    uid: string;
    id: string;
    displayName?: string | null;
    email?: string | null;
    photoURL?: string | null;
    role?: 'admin' | 'teacher' | 'student';
}

export interface AssignmentSubmission {
  id: string;
  assignmentId: string;
  studentId: string;
  student?: UserProfile;
  fileUrl: string;
  submittedAt: Timestamp;
  grade?: number | null;
  feedback?: string | null;
}
