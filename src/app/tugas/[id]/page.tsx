'use client';

import { useParams } from 'next/navigation';
import { useDocument } from '@/hooks/use-firestore';
import { Assignment } from '@/types';
import { Header } from '@/app/header';
import { Footer } from '@/components/footer';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AlertCircle, Calendar, Upload, FileText, CheckCircle } from 'lucide-react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import Link from 'next/link';

export default function DetailTugasPage() {
  const { id: assignmentId } = useParams();
  const { data: assignment, loading } = useDocument<Assignment>('assignments', assignmentId as string);

  // Placeholder state, to be implemented
  const isSubmitted = false; 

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
          <Card className="shadow-lg">
            <CardHeader>
              <p className="text-muted-foreground">{assignment.subject}</p>
              <CardTitle className="text-2xl md:text-3xl font-headline">{assignment.title}</CardTitle>
              <div className="flex items-center gap-4 text-sm text-muted-foreground pt-2">
                <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    <span>Batas Waktu: {format(dueDate, 'd MMMM yyyy, HH:mm', { locale: id })}</span>
                </div>
                {isOverdue && !isSubmitted && <span className="text-red-500 font-medium">(Terlambat)</span>}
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

                <div>
                   <h3 className="flex items-center gap-2 font-semibold mb-2 text-lg">
                    <Upload className="h-5 w-5" />
                    Pengumpulan Tugas
                  </h3>
                  {isSubmitted ? (
                     <div className="border-l-4 border-green-500 bg-green-50 p-4 rounded-r-lg">
                        <div className="flex items-center gap-3">
                            <CheckCircle className="h-6 w-6 text-green-600"/>
                            <div>
                                <p className="font-semibold text-green-800">Tugas Sudah Dikumpulkan</p>
                                <p className="text-sm text-green-700">Anda telah mengumpulkan tugas ini. Menunggu penilaian dari guru.</p>
                            </div>
                        </div>
                     </div>
                  ) : (
                    <div className="border p-6 rounded-lg bg-background">
                        <p className="text-sm text-muted-foreground mb-4">
                           Unggah file tugas Anda di sini. Format yang diizinkan: .zip, .rar, .pdf, .docx.
                        </p>
                        <input type="file" className="w-full text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20"/>
                         <Button className="mt-4" disabled={isOverdue}>
                            Kumpulkan Tugas
                        </Button>
                        {isOverdue && <p className="text-xs text-red-500 mt-2">Batas waktu pengumpulan sudah lewat.</p>}
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}
