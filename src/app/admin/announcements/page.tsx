
"use client";

import { useState } from 'react';
import { PlusCircle, MoreHorizontal } from 'lucide-react';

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
import { Badge } from '@/components/ui/badge';
import { useCollection } from '@/hooks/use-firestore';
import { Announcement } from '@/types';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { AnnouncementForm } from './announcement-form';
import { useToast } from '@/hooks/use-toast';
import { deleteDoc, doc } from 'firebase/firestore';
import { getFirebase } from '@/lib/firebase';


export default function AnnouncementsPage() {
    const { data: announcements, loading } = useCollection<Announcement>('announcements');
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [selectedAnnouncement, setSelectedAnnouncement] = useState<Announcement | null>(null);
    const [announcementToDelete, setAnnouncementToDelete] = useState<Announcement | null>(null);
    const { toast } = useToast();

    const handleAdd = () => {
        setSelectedAnnouncement(null);
        setIsFormOpen(true);
    };

    const handleEdit = (item: Announcement) => {
        setSelectedAnnouncement(item);
        setIsFormOpen(true);
    };

    const handleDeleteClick = (item: Announcement) => {
        setAnnouncementToDelete(item);
        setIsDeleteDialogOpen(true);
    }

    const handleDeleteConfirm = async () => {
        if (!announcementToDelete) return;
        const { db } = getFirebase();

        try {
            await deleteDoc(doc(db, 'announcements', announcementToDelete.id));

            toast({
                title: "Pengumuman Dihapus",
                description: "Pengumuman berhasil dihapus.",
            });

        } catch (error) {
            console.error("Error deleting announcement:", error);
            toast({
                variant: 'destructive',
                title: "Gagal Menghapus",
                description: "Terjadi kesalahan saat menghapus pengumuman.",
            });
        } finally {
            setIsDeleteDialogOpen(false);
            setAnnouncementToDelete(null);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center">
                <div className="flex-1">
                    <h1 className="text-lg font-semibold md:text-2xl font-headline">Manajemen Pengumuman</h1>
                    <p className="text-muted-foreground text-sm">Kelola semua pengumuman penting untuk siswa dan guru.</p>
                </div>
                <Button onClick={handleAdd}>
                    <PlusCircle className="h-4 w-4 mr-2" />
                    Tambah Pengumuman
                </Button>
            </div>
            <Card>
                <CardHeader>
                    <CardTitle>Daftar Pengumuman</CardTitle>
                    <CardDescription>
                        Total {loading ? 'memuat...' : `${announcements.length} pengumuman.`}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Judul</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="hidden md:table-cell">
                                    Tanggal Dibuat
                                </TableHead>
                                <TableHead>
                                    <span className="sr-only">Actions</span>
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={4} className="text-center">Memuat data pengumuman...</TableCell>
                                </TableRow>
                            ) : announcements.map(item => (
                                <TableRow key={item.id}>
                                    <TableCell className="font-medium">
                                        {item.title}
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant={item.status === 'Active' ? 'default' : 'secondary'}>{item.status}</Badge>
                                    </TableCell>
                                    <TableCell className="hidden md:table-cell">
                                        {item.createdAt ? format(item.createdAt.toDate(), 'd MMMM yyyy', { locale: id }) : '-'}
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

            <AnnouncementForm
                isOpen={isFormOpen}
                setIsOpen={setIsFormOpen}
                announcement={selectedAnnouncement}
            />

            <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                    <AlertDialogTitle>Anda yakin ingin menghapus pengumuman ini?</AlertDialogTitle>
                    <AlertDialogDescription>
                        Tindakan ini tidak dapat dibatalkan. Ini akan menghapus data pengumuman secara permanen.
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
