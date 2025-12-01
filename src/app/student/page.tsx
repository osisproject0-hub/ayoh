
"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, ClipboardCheck, Star } from 'lucide-react';
import { useCollection } from "@/hooks/use-firestore";
import { LearningMaterial, Assignment } from "@/types";

export default function StudentDashboard() {
  const { data: assignments, loading: assignmentsLoading } = useCollection<Assignment>('assignments');
  const { data: materials, loading: materialsLoading } = useCollection<LearningMaterial>('learningMaterials');

  const upcomingAssignments = assignments.filter(a => a.dueDate.toDate() > new Date()).length;

  return (
    <>
      <div className="flex items-center">
        <h1 className="text-lg font-semibold md:text-2xl font-headline">Dasbor Siswa</h1>
      </div>
      <div
        className="flex flex-1 items-start justify-start rounded-lg border border-dashed shadow-sm p-4 md:p-8"
      >
        <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4 w-full">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Materi</CardTitle>
                    <BookOpen className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{materialsLoading ? '...' : materials.length}</div>
                    <p className="text-xs text-muted-foreground">materi belajar tersedia</p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Tugas Mendatang</CardTitle>
                    <ClipboardCheck className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{assignmentsLoading ? '...' : upcomingAssignments}</div>
                    <p className="text-xs text-muted-foreground">tugas perlu dikerjakan</p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">E-Portfolio</CardTitle>
                    <Star className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">Segera</div>
                    <p className="text-xs text-muted-foreground">kelola karya dan prestasi Anda</p>
                </CardContent>
            </Card>
        </div>
      </div>
    </>
  );
}
