
'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useCollection, useDocument } from '@/hooks/use-firestore';
import { Assignment, AssignmentSubmission, UserProfile } from '@/types';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Download, Award, User, Clock, CheckCircle } from 'lucide-react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { doc, getDoc } from 'firebase/firestore';
import { getFirebase } from '@/lib/firebase';
import { Skeleton } from '@/components/ui/skeleton';
import { GradingForm } from './grading-form';

type SubmissionWithUser = AssignmentSubmission & { student?: UserProfile };

export default function SubmissionsPage() {
  const { id: assignmentId } = useParams();
  const router = useRouter();

  const { data: assignment, loading: assignmentLoading } = useDocument<Assignment>('assignments', assignmentId as string);
  const { data: submissions, loading: submissionsLoading, setData: setSubmissionsData } = useCollection<AssignmentSubmission>(`assignments/${assignmentId}/submissions`);

  const [submissionsWithUsers, setSubmissionsWithUsers] = useState<SubmissionWithUser[]>([]);
  const [isFetchingUsers, setIsFetchingUsers] = useState(true);
  const [isGradingFormOpen, setIsGradingFormOpen] = useState(false);
  const [selectedSubmission, setSelectedSubmission] = useState<SubmissionWithUser | null>(null);

  const fetchUsers = useCallback(async () => {
    if (submissions.length > 0) {
      const { db } = getFirebase();
      setIsFetchingUsers(true);
      const submissionsWithUserDetails = await Promise.all(
        submissions.map(async (submission) => {
          if (!submission.studentId) return submission;
          const userDoc = await getDoc(doc(db, 'users', submission.studentId));
          if (userDoc.exists()) {
            return { ...submission, student: userDoc.data() as UserProfile };
          }
          return submission;
        })
      );
      setSubmissionsWithUsers(submissionsWithUserDetails);
      setIsFetchingUsers(false);
    } else {
      setSubmissionsWithUsers([]);
      setIsFetchingUsers(false);
    }
  }, [submissions]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleOpenGradingForm = (submission: SubmissionWithUser) => {
    setSelectedSubmission(submission);
    setIsGradingFormOpen(true);
  };
  
  const handleGradeUpdate = (updatedSubmission: AssignmentSubmission) => {
    setSubmissionsWithUsers(prev => 
      prev.map(s => s.id === updatedSubmission.id ? { ...s, ...updatedSubmission } : s)
    );
  };

  const loading = assignmentLoading || submissionsLoading || isFetchingUsers;

  return (
    <div className="space-y-6">
      <Button variant="outline" onClick={() => router.back()}>
        <ArrowLeft className="mr-2 h-4 w-4" />
        Kembali ke Daftar Tugas
      </Button>

      <Card>
        <CardHeader>
            {assignmentLoading ? (
                <>
                    <Skeleton className="h-8 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                </>
            ) : (
                <>
                    <CardTitle className="font-headline text-xl md:text-2xl">Pengumpulan Tugas: {assignment?.title}</CardTitle>
                    <CardDescription>{assignment?.subject}</CardDescription>
                </>
            )}
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead><User className="inline-block mr-2" />Siswa</TableHead>
                <TableHead><Clock className="inline-block mr-2" />Waktu Pengumpulan</TableHead>
                <TableHead>Nilai</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                Array.from({ length: 3 }).map((_, i) => (
                    <TableRow key={i}>
                        <TableCell><Skeleton className="h-6 w-32" /></TableCell>
                        <TableCell><Skeleton className="h-6 w-40" /></TableCell>
                        <TableCell><Skeleton className="h-6 w-12" /></TableCell>
                        <TableCell className="text-right"><Skeleton className="h-8 w-24 inline-block" /></TableCell>
                    </TableRow>
                ))
              ) : submissionsWithUsers.length > 0 ? (
                submissionsWithUsers.map((submission) => (
                  <TableRow key={submission.id}>
                    <TableCell className="font-medium">{submission.student?.displayName || submission.student?.email || submission.studentId}</TableCell>
                    <TableCell>{submission.submittedAt ? format(submission.submittedAt.toDate(), 'd MMM yyyy, HH:mm', { locale: id }) : '-'}</TableCell>
                    <TableCell>
                      {submission.grade !== null && typeof submission.grade !== 'undefined' ? (
                          <span className="font-bold text-lg">{submission.grade}</span>
                      ) : (
                          <span className="text-muted-foreground text-xs italic">Belum dinilai</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                       <Button size="sm" variant="outline" asChild className="mr-2">
                            <a href={submission.fileUrl} target="_blank" rel="noopener noreferrer">
                                <Download className="mr-2 h-4 w-4"/>
                                Unduh
                            </a>
                       </Button>
                      {submission.grade !== null && typeof submission.grade !== 'undefined' ? (
                        <Button size="sm" variant="secondary" onClick={() => handleOpenGradingForm(submission)}>
                           <CheckCircle className="mr-2 h-4 w-4"/> 
                           Edit Nilai
                        </Button>
                      ) : (
                        <Button size="sm" onClick={() => handleOpenGradingForm(submission)}>
                           <Award className="mr-2 h-4 w-4"/> 
                           Beri Nilai
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="text-center h-24">
                    Belum ada siswa yang mengumpulkan tugas ini.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {selectedSubmission && (
        <GradingForm
          isOpen={isGradingFormOpen}
          setIsOpen={setIsGradingFormOpen}
          submission={selectedSubmission}
          onGradeUpdate={handleGradeUpdate}
        />
      )}
    </div>
  );
}
