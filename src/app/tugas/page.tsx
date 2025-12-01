'use client';

import { useCollection } from '@/hooks/use-firestore';
import { Assignment } from '@/types';
import { Header } from '@/app/header';
import { Footer } from '@/components/footer';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ClipboardList, ChevronRight } from 'lucide-react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import Link from 'next/link';

export default function TugasSiswaPage() {
  const { data: assignments, loading } = useCollection<Assignment>('assignments', ['dueDate', 'asc']);

  const getStatus = (dueDate: Date) => {
    const now = new Date();
    if (now > dueDate) {
      return { text: 'Ditutup', color: 'text-red-500' };
    }
    return { text: 'Terbuka', color: 'text-green-500' };
  };

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      <main className="flex-1 py-12 md:py-20">
        <div className="container max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-3xl md:text-4xl font-headline font-bold text-primary">Daftar Tugas</h1>
            <p className="text-muted-foreground mt-2 max-w-2xl mx-auto">
              Lihat, kerjakan, dan kumpulkan tugas yang diberikan oleh guru Anda tepat waktu.
            </p>
          </div>

          {loading ? (
            <div className="space-y-4">
              <Skeleton className="h-28 w-full" />
              <Skeleton className="h-28 w-full" />
              <Skeleton className="h-28 w-full" />
            </div>
          ) : assignments.length > 0 ? (
            <div className="space-y-6">
              {assignments.map((assignment) => {
                const dueDate = assignment.dueDate.toDate();
                const status = getStatus(dueDate);
                return (
                  <Card key={assignment.id} className="hover:shadow-md transition-shadow">
                    <CardHeader className="grid grid-cols-1 md:grid-cols-4 gap-4 items-start">
                        <div className="md:col-span-3">
                            <CardTitle className="font-headline text-xl">{assignment.title}</CardTitle>
                            <CardDescription>{assignment.subject}</CardDescription>
                        </div>
                        <div className="text-left md:text-right">
                             <p className={`font-semibold ${status.color}`}>{status.text}</p>
                             <p className="text-xs text-muted-foreground">
                                Batas: {format(dueDate, 'd MMM yyyy, HH:mm', { locale: id })}
                             </p>
                        </div>
                    </CardHeader>
                    <CardContent>
                      <Button asChild>
                        <Link href={`/tugas/${assignment.id}`}>
                           Lihat Detail & Kumpulkan <ChevronRight className="ml-2"/>
                        </Link>
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-20 border border-dashed rounded-lg">
              <ClipboardList className="mx-auto h-12 w-12 text-muted-foreground" />
              <h2 className="text-xl font-semibold mt-4">Belum Ada Tugas</h2>
              <p className="text-muted-foreground mt-2">Saat ini tidak ada tugas yang tersedia. Silakan periksa kembali nanti.</p>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
