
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
import { Event } from '@/types';
import { EventForm } from './event-form';
import { useToast } from '@/hooks/use-toast';
import { deleteDoc, doc } from 'firebase/firestore';
import { getFirebase } from '@/lib/firebase';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

export default function EventsPage() {
    const { data: events, loading } = useCollection<Event>('events', ['startDate', 'desc']);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
    const [eventToDelete, setEventToDelete] = useState<Event | null>(null);
    const { toast } = useToast();

    const handleAdd = () => {
        setSelectedEvent(null);
        setIsFormOpen(true);
    };

    const handleEdit = (item: Event) => {
        setSelectedEvent(item);
        setIsFormOpen(true);
    };

    const handleDeleteClick = (item: Event) => {
        setEventToDelete(item);
        setIsDeleteDialogOpen(true);
    }

    const handleDeleteConfirm = async () => {
        if (!eventToDelete) return;
        const { db } = getFirebase();

        try {
            await deleteDoc(doc(db, 'events', eventToDelete.id));

            toast({
                title: "Event Dihapus",
                description: "Event berhasil dihapus.",
            });

        } catch (error) {
            console.error("Error deleting event:", error);
            toast({
                variant: 'destructive',
                title: "Gagal Menghapus",
                description: "Terjadi kesalahan saat menghapus event.",
            });
        } finally {
            setIsDeleteDialogOpen(false);
            setEventToDelete(null);
        }
    };
    

    return (
        <div className="space-y-6">
            <div className="flex items-center">
                <div className="flex-1">
                    <h1 className="text-lg font-semibold md:text-2xl font-headline">Manajemen Event</h1>
                    <p className="text-muted-foreground text-sm">Kelola semua acara dan kegiatan penting sekolah.</p>
                </div>
                <Button onClick={handleAdd}>
                    <PlusCircle className="h-4 w-4 mr-2" />
                    Tambah Event
                </Button>
            </div>
            <Card>
                <CardHeader>
                    <CardTitle>Daftar Event</CardTitle>
                    <CardDescription>
                        Total {loading ? 'memuat...' : `${events.length} event.`}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Nama Event</TableHead>
                                <TableHead>Jenis</TableHead>
                                <TableHead>Tanggal Mulai</TableHead>
                                <TableHead>
                                    <span className="sr-only">Actions</span>
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={4} className="text-center">Memuat data event...</TableCell>
                                </TableRow>
                            ) : events.map(item => (
                                <TableRow key={item.id}>
                                    <TableCell className="font-medium">
                                        {item.name}
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant={item.type === 'Academic' ? 'default' : 'secondary'}>{item.type}</Badge>
                                    </TableCell>
                                    <TableCell>
                                        {item.startDate ? format(item.startDate.toDate(), 'd MMMM yyyy', { locale: id }) : '-'}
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

            <EventForm
                isOpen={isFormOpen}
                setIsOpen={setIsFormOpen}
                event={selectedEvent}
            />

            <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                    <AlertDialogTitle>Anda yakin ingin menghapus event ini?</AlertDialogTitle>
                    <AlertDialogDescription>
                        Tindakan ini tidak dapat dibatalkan. Ini akan menghapus data event secara permanen dari server.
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
