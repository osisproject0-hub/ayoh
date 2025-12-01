
'use client';

import { useParams, useRouter } from 'next/navigation';
import { useDocument } from '@/hooks/use-firestore';
import { Assignment, AssignmentSubmission } from '@/types';
import { Header } from '@/app/header';
import { Footer } from '@/components/footer';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AlertCircle, Calendar, Upload, FileText, CheckCircle, Loader2, Award } from 'lucide-react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import Link from 'next/link';
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { getFirebase } from '@/lib/firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { collection, addDoc, serverTimestamp, query, where, getDocs, onSnapshot } from 'firebase/firestore';
import { Input } from '@/components/ui/input';

export default function DetailTugasPage() {
  const { id: assignmentId } = useParams();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { data: assignment, loading: assignmentLoading } = useDocument<Assignment>('assignments', assignmentId as string);
  const { toast } = useToast();

  const [file, setFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submission, setSubmission] = useState<AssignmentSubmission | null>(null);
  const [isCheckingSubmission, setIsCheckingSubmission] = useState(true);

  const loading = authLoading || assignmentLoading || isCheckingSubmission;

  useEffect(() => {
    if (user && assignment) {
      const { db } = getFirebase();
      setIsCheckingSubmission(true);
      const submissionsRef = collection(db, `assignments/${assignment.id}/submissions`);
      const q = query(submissionsRef, where("studentId", "==", user.uid));
      
      const unsubscribe = onSnapshot(q, (snapshot) => {
        if (!snapshot.empty) {
          const submissionDoc = snapshot.docs[0];
          setSubmission({ id: submissionDoc.id, ...submissionDoc.data() } as AssignmentSubmission);
        } else {
          setSubmission(null);
        }
        setIsCheckingSubmission(false);
      }, (error) => {
        console.error("Error listening to submission: ", error);
        setIsCheckingSubmission(false);
      });

      return () => unsubscribe();

    } else if (!authLoading) {
      // If user is not logged in or assignment is not loaded, no need to check submission
      setIsCheckingSubmission(false);
    }
  }, [user, assignment, authLoading]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmission = async () => {
    if (!user) {
      toast({ variant: 'destructive', title: 'Anda Belum Login', description: 'Silakan login terlebih dahulu untuk mengumpulkan tugas.' });
      router.push('/login');
      return;
    }
    if (!file) {
      toast({ variant: 'destructive', title: 'File Belum Dipilih', description: 'Silakan pilih file tugas Anda untuk diunggah.' });
      return;
    }
    if (!assignmentId) return;

    setIsSubmitting(true);
    const { db, storage } = getFirebase();
    try {
      const storageRef = ref(storage, `assignment-submissions/${assignmentId}/${user.uid}/${file.name}`);
      const snapshot = await uploadBytes(storageRef, file);
      const fileUrl = await getDownloadURL(snapshot.ref);

      const submissionsRef = collection(db, `assignments/${assignmentId}/submissions`);
      await addDoc(submissionsRef, {
        assignmentId: assignmentId,
        studentId: user.uid,
        fileUrl: fileUrl,
        submittedAt: serverTimestamp(),
        grade: null,
        feedback: null,
      });

      toast({ title: 'Tugas Berhasil Dikumpulkan', description: 'Tugas Anda telah berhasil diunggah dan diserahkan.' });

    } catch (error) {
      console.error('Error submitting assignment:', error);
      toast({ variant: 'destructive', title: 'Gagal Mengumpulkan', description: 'Terjadi kesalahan. Silakan coba lagi.' });
    } finally {
      setIsSubmitting(false);
    }
  };


  if (loading) {
    return (
      <div className="flex flex-col min-h-screen">
        <Header />
        <main className="flex-1 py-20">
          <div className="container max-w-3xl mx-auto">
            <Skeleton className="w-full h-96" />
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!assignment) {
    return (
      <div className="flex flex-col min-h-screen">
        <Header />
        <main className="flex-1 py-20">
          <div className="container max-w-3xl mx-auto text-center">
            <Card>
              <CardHeader>
                <AlertCircle className="h-12 w-12 text-destructive mx-auto" />
                <CardTitle className="mt-4">Tugas Tidak Ditemukan</CardTitle>
                <CardDescription>Tugas yang Anda cari tidak ada atau mungkin telah dihapus.</CardDescription>
              </CardHeader>
              <CardContent>
                <Button asChild>
                  <Link href="/tugas">Kembali ke Daftar Tugas</Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const dueDate = assignment.dueDate.toDate();
  const isOverdue = new Date() > dueDate;

  return (
    <div className="flex flex-col min-h-screen bg-secondary/30">
      <Header />
      <main className="flex-1 py-12 md:py-20">
        <div className="container max-w-4xl mx-auto">
          <div className="grid gap-8 md:grid-cols-3">
            <div className="md:col-span-2 space-y-8">
              <Card className="shadow-lg">
                <CardHeader>
                  <p className="text-muted-foreground">{assignment.subject}</p>
                  <CardTitle className="text-2xl md:text-3xl font-headline">{assignment.title}</CardTitle>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground pt-2">
                    <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        <span>Batas Waktu: {format(dueDate, 'd MMMM yyyy, HH:mm', { locale: id })}</span>
                    </div>
                    {isOverdue && !submission && <span className="text-red-500 font-medium">(Terlambat)</span>}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="border-t pt-6 space-y-6">
                    <div>
                      <h3 className="flex items-center gap-2 font-semibold mb-2 text-lg">
                        <FileText className="h-5 w-5" />
                        Instruksi Tugas
                      </h3>
                      <div className="prose prose-sm max-w-none text-foreground/90">
                        <p>{assignment.description}</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {!submission && (
                <Card>
                   <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-xl">
                        <Upload className="h-5 w-5" />
                        Pengumpulan Tugas
                      </CardTitle>
                   </CardHeader>
                   <CardContent>
                        <div className="border p-6 rounded-lg bg-background">
                            <p className="text-sm text-muted-foreground mb-4">
                               Unggah file tugas Anda di sini. Format yang diizinkan: .zip, .rar, .pdf, .docx.
                            </p>
                            <Input type="file" onChange={handleFileChange} className="w-full text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20"/>
                             <Button className="mt-4" onClick={handleSubmission} disabled={isOverdue || isSubmitting}>
                                {isSubmitting ? <><Loader2 className="animate-spin mr-2" /> Mengumpulkan...</> : 'Kumpulkan Tugas'}
                            </Button>
                            {isOverdue && <p className="text-xs text-red-500 mt-2">Batas waktu pengumpulan sudah lewat.</p>}
                        </div>
                   </CardContent>
                </Card>
              )}
            </div>

            <div className="space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg">Status Pengumpulan</CardTitle>
                    </CardHeader>
                    <CardContent>
                       {submission ? (
                         <div className="space-y-4">
                             <div className="border-l-4 border-green-500 bg-green-50 p-4 rounded-r-lg">
                                <div className="flex items-start gap-3">
                                    <CheckCircle className="h-6 w-6 text-green-600 mt-1"/>
                                    <div>
                                        <p className="font-semibold text-green-800">Tugas Sudah Dikumpulkan</p>
                                        <p className="text-sm text-green-700">Pada {submission.submittedAt ? format(submission.submittedAt.toDate(), 'd MMM yyyy, HH:mm') : ''}.</p>
                                    </div>
                                </div>
                             </div>
                              <a href={submission.fileUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-primary hover:underline">Lihat file yang dikumpulkan</a>
                         </div>
                      ) : (
                         <div className="text-center text-muted-foreground py-6">
                           <p className="font-medium">Belum Mengumpulkan</p>
                           <p className="text-sm">Segera kumpulkan tugas Anda sebelum batas waktu.</p>
                         </div>
                      )}
                    </CardContent>
                </Card>
                 {submission && (submission.grade !== null && typeof submission.grade !== 'undefined') && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg flex items-center gap-2">
                                <Award className="h-5 w-5 text-primary"/>
                                Hasil Penilaian
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <p className="text-sm text-muted-foreground">Nilai</p>
                                <p className="text-4xl font-bold">{submission.grade}</p>
                            </div>
                            {submission.feedback && (
                                <div>
                                    <p className="text-sm text-muted-foreground">Umpan Balik dari Guru</p>
                                    <p className="text-sm border-l-2 pl-3 mt-1 italic">"{submission.feedback}"</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                 )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
