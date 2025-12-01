
"use client";

import { useState } from 'react';
import { PlusCircle, MoreHorizontal, ClipboardCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { 
    AlertDialog, 
    AlertDialogAction, 
    AlertDialogCancel, 
    AlertDialogContent, 
    AlertDialogDescription, 
    AlertDialogFooter, 
    AlertDialogHeader, 
    AlertDialogTitle 
} from '@/components/ui/alert-dialog';
import { useCollection } from '@/hooks/use-firestore';
import { Assignment } from '@/types';
import { AssignmentForm } from './assignment-form';
import { useToast } from '@/hooks/use-toast';
import { deleteDoc, doc } from 'firebase/firestore';
import { getFirebase } from '@/lib/firebase';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { useRouter } from 'next/navigation';

export default function AssignmentsPage() {
    const { data: assignments, loading } = useCollection<Assignment>('assignments');
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);
    const [assignmentToDelete, setAssignmentToDelete] = useState<Assignment | null>(null);
    const { toast } = useToast();
    const router = useRouter();

    const handleAdd = () => {
        setSelectedAssignment(null);
        setIsFormOpen(true);
    };

    const handleEdit = (item: Assignment) => {
        setSelectedAssignment(item);
        setIsFormOpen(true);
    };

    const handleDeleteClick = (item: Assignment) => {
        setAssignmentToDelete(item);
        setIsDeleteDialogOpen(true);
    }

    const handleDeleteConfirm = async () => {
        if (!assignmentToDelete) return;
        const { db } = getFirebase();

        try {
            await deleteDoc(doc(db, 'assignments', assignmentToDelete.id));
            // Note: Also delete submissions from subcollection if needed in production

            toast({
                title: "Tugas Dihapus",
                description: "Tugas belajar berhasil dihapus.",
            });

        } catch (error) {
            console.error("Error deleting assignment:", error);
            toast({
                variant: 'destructive',
                title: "Gagal Menghapus",
                description: "Terjadi kesalahan saat menghapus tugas.",
            });
        } finally {
            setIsDeleteDialogOpen(false);
            setAssignmentToDelete(null);
        }
    };
    
    const handleViewSubmissions = (assignmentId: string) => {
        router.push(`/admin/assignments/${assignmentId}/submissions`);
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center">
                <div className="flex-1">
                    <h1 className="text-lg font-semibold md:text-2xl font-headline">Manajemen Tugas (LMS)</h1>
                    <p className="text-muted-foreground text-sm">Buat, kelola, dan nilai tugas yang diberikan kepada siswa.</p>
                </div>
                <Button onClick={handleAdd}>
                    <PlusCircle className="h-4 w-4 mr-2" />
                    Buat Tugas Baru
                </Button>
            </div>
            <Card>
                <CardHeader>
                    <CardTitle>Daftar Tugas</CardTitle>
                    <CardDescription>
                        Total {loading ? 'memuat...' : `${assignments.length} tugas.`}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Judul Tugas</TableHead>
                                <TableHead>Mata Pelajaran</TableHead>
                                <TableHead>Batas Waktu</TableHead>
                                <TableHead>
                                    <span className="sr-only">Actions</span>
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={4} className="text-center">Memuat data tugas...</TableCell>
                                </TableRow>
                            ) : assignments.map(item => (
                                <TableRow key={item.id}>
                                    <TableCell className="font-medium">
                                        {item.title}
                                    </TableCell>
                                    <TableCell>
                                        {item.subject}
                                    </TableCell>
                                    <TableCell>
                                        {item.dueDate ? format(item.dueDate.toDate(), 'd MMMM yyyy, HH:mm', { locale: id }) : '-'}
                                    </TableCell>
                                    <TableCell>
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button
                                            aria-haspopup="true"
                                            size="icon"
                                            variant="ghost"
                                            >
                                            <MoreHorizontal className="h-4 w-4" />
                                            <span className="sr-only">Toggle menu</span>
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                            <DropdownMenuItem onClick={() => handleEdit(item)}>Edit</DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => handleViewSubmissions(item.id)}>Lihat Pengumpulan</DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => handleDeleteClick(item)} className="text-destructive">Hapus</DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <AssignmentForm
                isOpen={isFormOpen}
                setIsOpen={setIsFormOpen}
                assignment={selectedAssignment}
            />

            <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                    <AlertDialogTitle>Anda yakin ingin menghapus tugas ini?</AlertDialogTitle>
                    <AlertDialogDescription>
                        Tindakan ini tidak dapat dibatalkan. Ini akan menghapus data tugas secara permanen dari server. Pengumpulan tugas oleh siswa juga mungkin akan terpengaruh.
                    </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                    <AlertDialogCancel>Batal</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDeleteConfirm}>Lanjutkan</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
