
"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, ClipboardCheck } from 'lucide-react';
import { useCollection } from "@/hooks/use-firestore";
import { LearningMaterial, Assignment } from "@/types";
import { useAuth } from "@/hooks/use-auth";

export default function TeacherDashboard() {
  const { user } = useAuth();
  const { data: materials, loading: materialsLoading } = useCollection<LearningMaterial>('learningMaterials');
  const { data: assignments, loading: assignmentsLoading } = useCollection<Assignment>('assignments');

  const myMaterials = materials.filter(m => m.uploaderId === user?.uid).length;
  const myAssignments = assignments.filter(a => a.creatorId === user?.uid).length;

  return (
    <>
      <div className="flex items-center">
        <h1 className="text-lg font-semibold md:text-2xl font-headline">Dasbor Guru</h1>
      </div>
      <div
        className="flex flex-1 items-start justify-start rounded-lg border border-dashed shadow-sm p-4 md:p-8"
      >
        <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4 w-full">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Materi Saya</CardTitle>
                    <BookOpen className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{materialsLoading ? '...' : myMaterials}</div>
                    <p className="text-xs text-muted-foreground">total materi yang sudah diunggah</p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Tugas Saya</CardTitle>
                    <ClipboardCheck className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{assignmentsLoading ? '...' : myAssignments}</div>
                    <p className="text-xs text-muted-foreground">total tugas yang sudah dibuat</p>
                </CardContent>
            </Card>
        </div>
      </div>
    </>
  );
}
