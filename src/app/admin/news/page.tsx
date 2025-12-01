
"use client";

import { useState } from 'react';
import { PlusCircle, MoreHorizontal } from 'lucide-react';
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
} from "@/components/ui/dropdown-menu"
import { Badge } from '@/components/ui/badge';
import { useCollection } from '@/hooks/use-firestore';
import { NewsArticle } from '@/types';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { NewsForm } from './news-form';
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
import { deleteDoc, doc } from 'firebase/firestore';
import { deleteObject, ref } from 'firebase/storage';
import { getFirebase } from '@/lib/firebase';
import { useToast } from '@/hooks/use-toast';

export default function NewsPage() {
    const { data: news, loading } = useCollection<NewsArticle>('news');
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [selectedNews, setSelectedNews] = useState<NewsArticle | null>(null);
    const [newsToDelete, setNewsToDelete] = useState<NewsArticle | null>(null);
    const { toast } = useToast();

    const handleAdd = () => {
        setSelectedNews(null);
        setIsFormOpen(true);
    };

    const handleEdit = (newsItem: NewsArticle) => {
        setSelectedNews(newsItem);
        setIsFormOpen(true);
    };

    const handleDeleteClick = (newsItem: NewsArticle) => {
        setNewsToDelete(newsItem);
        setIsDeleteDialogOpen(true);
    }

    const handleDeleteConfirm = async () => {
        if (!newsToDelete) return;
        const { db, storage } = getFirebase();

        try {
            // Delete image from storage if it exists
            if (newsToDelete.imageUrl) {
                try {
                  const imageRef = ref(storage, newsToDelete.imageUrl);
                  await deleteObject(imageRef);
                } catch (storageError: any) {
                  // If file doesn't exist, we can ignore the error and proceed to delete the doc
                  if (storageError.code !== 'storage/object-not-found') {
                    throw storageError;
                  }
                }
            }

            // Delete document from firestore
            await deleteDoc(doc(db, 'news', newsToDelete.id));

            toast({
                title: "Berita Dihapus",
                description: "Artikel berita berhasil dihapus.",
            });

        } catch (error) {
            console.error("Error deleting news:", error);
            toast({
                variant: 'destructive',
                title: "Gagal Menghapus",
                description: "Terjadi kesalahan saat menghapus berita.",
            });
        } finally {
            setIsDeleteDialogOpen(false);
            setNewsToDelete(null);
        }
    };
    

    return (
        <div className="space-y-6">
            <div className="flex items-center">
                <div className="flex-1">
                    <h1 className="text-lg font-semibold md:text-2xl font-headline">Manajemen Berita</h1>
                    <p className="text-muted-foreground text-sm">Buat, edit, dan kelola semua berita sekolah di sini.</p>
                </div>
                <Button onClick={handleAdd}>
                    <PlusCircle className="h-4 w-4 mr-2" />
                    Tambah Berita
                </Button>
            </div>
            <Card>
                <CardHeader>
                    <CardTitle>Daftar Berita</CardTitle>
                    <CardDescription>
                        Total {loading ? 'memuat...' : `${news.length} berita.`}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="hidden w-[100px] sm:table-cell">
                                    <span className="sr-only">Image</span>
                                </TableHead>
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
                                    <TableCell colSpan={5} className="text-center">Memuat data berita...</TableCell>
                                </TableRow>
                            ) : news.map(newsItem => (
                                <TableRow key={newsItem.id}>
                                    <TableCell className="hidden sm:table-cell">
                                        <Image
                                            alt={newsItem.title}
                                            className="aspect-square rounded-md object-cover"
                                            height="64"
                                            src={newsItem.imageUrl || "https://placehold.co/64x64/e2e8f0/64748b?text=N/A"}
                                            width="64"
                                        />
                                    </TableCell>
                                    <TableCell className="font-medium">
                                        {newsItem.title}
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant={newsItem.status === 'Published' ? 'default' : 'secondary'}>{newsItem.status}</Badge>
                                    </TableCell>
                                    <TableCell className="hidden md:table-cell">
                                        {newsItem.createdAt ? format(newsItem.createdAt.toDate(), 'd MMMM yyyy', { locale: id }) : '-'}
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
                                            <DropdownMenuItem onClick={() => handleEdit(newsItem)}>Edit</DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => handleDeleteClick(newsItem)} className="text-destructive">Delete</DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <NewsForm
                isOpen={isFormOpen}
                setIsOpen={setIsFormOpen}
                newsArticle={selectedNews}
            />

            <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                    <AlertDialogTitle>Anda yakin ingin menghapus berita ini?</AlertDialogTitle>
                    <AlertDialogDescription>
                        Tindakan ini tidak dapat dibatalkan. Ini akan menghapus data berita secara permanen dari server.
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
