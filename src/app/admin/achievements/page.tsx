
"use client";

import { useState } from 'react';
import { PlusCircle, MoreHorizontal, Award } from 'lucide-react';
import Image from 'next/image';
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
} from "@/components/ui/dropdown-menu";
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
import { Badge } from '@/components/ui/badge';
import { useCollection } from '@/hooks/use-firestore';
import { Achievement } from '@/types';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { AchievementForm } from './achievement-form';
import { useToast } from '@/hooks/use-toast';
import { deleteDoc, doc } from 'firebase/firestore';
import { deleteObject, ref } from 'firebase/storage';
import { getFirebase } from '@/lib/firebase';

export default function AchievementsPage() {
    const { data: achievements, loading } = useCollection<Achievement>('achievements', ['date', 'desc']);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [selectedAchievement, setSelectedAchievement] = useState<Achievement | null>(null);
    const [achievementToDelete, setAchievementToDelete] = useState<Achievement | null>(null);
    const { toast } = useToast();

    const handleAdd = () => {
        setSelectedAchievement(null);
        setIsFormOpen(true);
    };

    const handleEdit = (item: Achievement) => {
        setSelectedAchievement(item);
        setIsFormOpen(true);
    };

    const handleDeleteClick = (item: Achievement) => {
        setAchievementToDelete(item);
        setIsDeleteDialogOpen(true);
    }

    const handleDeleteConfirm = async () => {
        if (!achievementToDelete) return;
        const { db, storage } = getFirebase();

        try {
            if (achievementToDelete.proofUrl) {
                try {
                  const imageRef = ref(storage, achievementToDelete.proofUrl);
                  await deleteObject(imageRef);
                } catch (storageError: any) {
                  if (storageError.code !== 'storage/object-not-found') {
                    throw storageError;
                  }
                }
            }

            await deleteDoc(doc(db, 'achievements', achievementToDelete.id));

            toast({
                title: "Prestasi Dihapus",
                description: "Data prestasi berhasil dihapus.",
            });

        } catch (error) {
            console.error("Error deleting achievement:", error);
            toast({
                variant: 'destructive',
                title: "Gagal Menghapus",
                description: "Terjadi kesalahan saat menghapus data prestasi.",
            });
        } finally {
            setIsDeleteDialogOpen(false);
            setAchievementToDelete(null);
        }
    };
    

    return (
        <div className="space-y-6">
            <div className="flex items-center">
                <div className="flex-1">
                    <h1 className="text-lg font-semibold md:text-2xl font-headline flex items-center gap-2"><Award className="h-6 w-6"/> Manajemen Prestasi</h1>
                    <p className="text-muted-foreground text-sm">Kelola semua data prestasi yang diraih oleh siswa dan sekolah.</p>
                </div>
                <Button onClick={handleAdd}>
                    <PlusCircle className="h-4 w-4 mr-2" />
                    Tambah Prestasi
                </Button>
            </div>
            <Card>
                <CardHeader>
                    <CardTitle>Daftar Prestasi</CardTitle>
                    <CardDescription>
                        Total {loading ? 'memuat...' : `${achievements.length} prestasi.`}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="hidden w-[100px] sm:table-cell">
                                    <span className="sr-only">Bukti</span>
                                </TableHead>
                                <TableHead>Judul Prestasi</TableHead>
                                <TableHead>Pemenang</TableHead>
                                <TableHead>Tingkat</TableHead>
                                <TableHead className="hidden md:table-cell">
                                    Tanggal
                                </TableHead>
                                <TableHead>
                                    <span className="sr-only">Actions</span>
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center">Memuat data prestasi...</TableCell>
                                </TableRow>
                            ) : achievements.map(item => (
                                <TableRow key={item.id}>
                                    <TableCell className="hidden sm:table-cell">
                                        <Image
                                            alt={item.title}
                                            className="aspect-square rounded-md object-cover"
                                            height="64"
                                            src={item.proofUrl || "https://placehold.co/64x64/e2e8f0/64748b?text=N/A"}
                                            width="64"
                                        />
                                    </TableCell>
                                    <TableCell className="font-medium">
                                        {item.title}
                                    </TableCell>
                                     <TableCell>{item.winnerName}</TableCell>
                                    <TableCell>
                                        <Badge variant="secondary">{item.level}</Badge>
                                    </TableCell>
                                    <TableCell className="hidden md:table-cell">
                                        {item.date ? format(item.date.toDate(), 'd MMMM yyyy', { locale: id }) : '-'}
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
                                            <DropdownMenuItem onClick={() => handleDeleteClick(item)} className="text-destructive">Delete</DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <AchievementForm
                isOpen={isFormOpen}
                setIsOpen={setIsFormOpen}
                achievement={selectedAchievement}
            />

            <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                    <AlertDialogTitle>Anda yakin ingin menghapus data prestasi ini?</AlertDialogTitle>
                    <AlertDialogDescription>
                        Tindakan ini tidak dapat dibatalkan. Ini akan menghapus data prestasi secara permanen.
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
