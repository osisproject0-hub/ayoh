
"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { BookOpen, ClipboardCheck, PlusCircle } from 'lucide-react';
import { useCollection } from "@/hooks/use-firestore";
import { LearningMaterial, Assignment } from "@/types";
import { useAuth } from "@/hooks/use-auth";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import Link from "next/link";

function StatCard({ title, value, icon, loading, description }: { title: string, value: number, icon: React.ReactNode, loading: boolean, description: string }) {
    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{title}</CardTitle>
                {icon}
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{loading ? '...' : value}</div>
                <p className="text-xs text-muted-foreground">{description}</p>
            </CardContent>
        </Card>
    )
}


export default function TeacherDashboard() {
  const { user } = useAuth();
  const { data: materials, loading: materialsLoading } = useCollection<LearningMaterial>('learningMaterials');
  const { data: assignments, loading: assignmentsLoading } = useCollection<Assignment>('assignments');

  const myMaterials = materials.filter(m => m.uploaderId === user?.uid);
  const myAssignments = assignments.filter(a => a.creatorId === user?.uid);

  const loading = materialsLoading || assignmentsLoading;

  return (
    <>
      <div className="flex items-center">
        <h1 className="text-lg font-semibold md:text-2xl font-headline">Dasbor Guru</h1>
      </div>
      <div className="grid gap-4 md:grid-cols-2 md:gap-8">
            <StatCard 
                title="Materi Saya"
                value={myMaterials.length}
                description="total materi yang sudah Anda unggah"
                icon={<BookOpen className="h-4 w-4 text-muted-foreground" />}
                loading={loading}
            />
            <StatCard 
                title="Tugas Saya"
                value={myAssignments.length}
                description="total tugas yang sudah Anda buat"
                icon={<ClipboardCheck className="h-4 w-4 text-muted-foreground" />}
                loading={loading}
            />
      </div>
      <div className="grid gap-8 md:grid-cols-2">
        <Card>
            <CardHeader>
                <CardTitle>Materi Pembelajaran Anda</CardTitle>
                <CardDescription>Daftar materi yang baru-baru ini Anda tambahkan.</CardDescription>
            </CardHeader>
            <CardContent>
                {loading ? <Skeleton className="h-24" /> : (
                    <ul className="space-y-2 text-sm">
                        {myMaterials.slice(0,3).map(m => <li key={m.id} className="font-medium">{m.title} <span className="text-muted-foreground">({m.subject})</span></li>)}
                        {myMaterials.length === 0 && <p className="text-muted-foreground">Anda belum mengunggah materi.</p>}
                    </ul>
                )}
                <Button variant="outline" size="sm" className="mt-4" asChild>
                    <Link href="/admin/lms"><PlusCircle className="mr-2 h-4 w-4"/>Lihat & Kelola Semua Materi</Link>
                </Button>
            </CardContent>
        </Card>
         <Card>
            <CardHeader>
                <CardTitle>Tugas yang Anda Buat</CardTitle>
                <CardDescription>Daftar tugas yang baru-baru ini Anda buat.</CardDescription>
            </CardHeader>
            <CardContent>
                {loading ? <Skeleton className="h-24" /> : (
                    <ul className="space-y-2 text-sm">
                        {myAssignments.slice(0,3).map(a => <li key={a.id} className="font-medium">{a.title} <span className="text-muted-foreground">({a.subject})</span></li>)}
                         {myAssignments.length === 0 && <p className="text-muted-foreground">Anda belum membuat tugas.</p>}
                    </ul>
                )}
                 <Button variant="outline" size="sm" className="mt-4" asChild>
                    <Link href="/admin/assignments"><PlusCircle className="mr-2 h-4 w-4"/>Lihat & Kelola Semua Tugas</Link>
                </Button>
            </CardContent>
        </Card>
      </div>
    </>
  );
}
