
"use client";

import { useState } from 'react';
import { PlusCircle, MoreHorizontal, Download } from 'lucide-react';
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
import { LearningMaterial } from '@/types';
import { LmsForm } from './lms-form';
import { useToast } from '@/hooks/use-toast';
import { deleteDoc, doc } from 'firebase/firestore';
import { deleteObject, ref } from 'firebase/storage';
import { getFirebase } from '@/lib/firebase';

export default function LmsPage() {
    const { data: materials, loading } = useCollection<LearningMaterial>('learningMaterials');
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [selectedMaterial, setSelectedMaterial] = useState<LearningMaterial | null>(null);
    const [materialToDelete, setMaterialToDelete] = useState<LearningMaterial | null>(null);
    const { toast } = useToast();

    const handleAdd = () => {
        setSelectedMaterial(null);
        setIsFormOpen(true);
    };

    const handleEdit = (item: LearningMaterial) => {
        setSelectedMaterial(item);
        setIsFormOpen(true);
    };

    const handleDeleteClick = (item: LearningMaterial) => {
        setMaterialToDelete(item);
        setIsDeleteDialogOpen(true);
    }

    const handleDeleteConfirm = async () => {
        if (!materialToDelete) return;
        const { db, storage } = getFirebase();

        try {
            // Delete file from storage
            const fileRef = ref(storage, materialToDelete.fileUrl);
            await deleteObject(fileRef);

            // Delete document from firestore
            await deleteDoc(doc(db, 'learningMaterials', materialToDelete.id));

            toast({
                title: "Materi Dihapus",
                description: "Materi belajar berhasil dihapus.",
            });

        } catch (error: any) {
            console.error("Error deleting material:", error);
            // Handle case where file might not exist in storage but doc does
            if (error.code === 'storage/object-not-found') {
                await deleteDoc(doc(db, 'learningMaterials', materialToDelete.id));
                 toast({
                    title: "Materi Dihapus",
                    description: "Materi belajar berhasil dihapus (file tidak ditemukan di storage).",
                });
            } else {
                 toast({
                    variant: 'destructive',
                    title: "Gagal Menghapus",
                    description: "Terjadi kesalahan saat menghapus materi.",
                });
            }
        } finally {
            setIsDeleteDialogOpen(false);
            setMaterialToDelete(null);
        }
    };
    

    return (
        <div className="space-y-6">
            <div className="flex items-center">
                <div className="flex-1">
                    <h1 className="text-lg font-semibold md:text-2xl font-headline">Manajemen Materi (LMS)</h1>
                    <p className="text-muted-foreground text-sm">Unggah, kelola, dan bagikan materi pembelajaran untuk siswa.</p>
                </div>
                <Button onClick={handleAdd}>
                    <PlusCircle className="h-4 w-4 mr-2" />
                    Tambah Materi
                </Button>
            </div>
            <Card>
                <CardHeader>
                    <CardTitle>Daftar Materi</CardTitle>
                    <CardDescription>
                        Total {loading ? 'memuat...' : `${materials.length} materi.`}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Judul Materi</TableHead>
                                <TableHead>Mata Pelajaran</TableHead>
                                <TableHead>Bab</TableHead>
                                <TableHead className="hidden md:table-cell">
                                    Aksi Cepat
                                </TableHead>
                                <TableHead>
                                    <span className="sr-only">Actions</span>
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center">Memuat data materi...</TableCell>
                                </TableRow>
                            ) : materials.map(item => (
                                <TableRow key={item.id}>
                                    <TableCell className="font-medium">
                                        {item.title}
                                    </TableCell>
                                    <TableCell>
                                        {item.subject}
                                    </TableCell>
                                    <TableCell>
                                        {item.chapter}
                                    </TableCell>
                                    <TableCell className="hidden md:table-cell">
                                      <Button variant="outline" size="sm" asChild>
                                        <a href={item.fileUrl} target="_blank" rel="noopener noreferrer">
                                          <Download className="h-3 w-3 mr-2" />
                                          Unduh
                                        </a>
                                      </Button>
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

            <LmsForm
                isOpen={isFormOpen}
                setIsOpen={setIsFormOpen}
                learningMaterial={selectedMaterial}
            />

            <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                    <AlertDialogTitle>Anda yakin ingin menghapus materi ini?</AlertDialogTitle>
                    <AlertDialogDescription>
                        Tindakan ini tidak dapat dibatalkan. Ini akan menghapus file materi secara permanen dari server.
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
