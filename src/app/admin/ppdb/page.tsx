
"use client";
import { useState } from 'react';
import { Search, MoreHorizontal, CheckCircle, XCircle, Clock, Users, RefreshCw, Eye } from 'lucide-react';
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
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { useCollection } from '@/hooks/use-firestore';
import { Registration } from '@/types';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { doc, updateDoc } from 'firebase/firestore';
import { getFirebase } from '@/lib/firebase';
import { useToast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useRouter } from 'next/navigation';

type RegistrationWithId = Registration & { id: string };
type Status = Registration['status'];

export default function PpdbAdminPage() {
  const { data: registrations, loading } = useCollection<RegistrationWithId>('registrations');
  const [filter, setFilter] = useState('');
  const [selectedRegistration, setSelectedRegistration] = useState<RegistrationWithId | null>(null);
  const [action, setAction] = useState<Status | null>(null);
  const { toast } = useToast();
  const router = useRouter();

  const filteredRegistrations = registrations.filter(
    (reg) =>
      (reg.fullName && reg.fullName.toLowerCase().includes(filter.toLowerCase())) ||
      (reg.previousSchool && reg.previousSchool.toLowerCase().includes(filter.toLowerCase()))
  );

  const handleUpdateStatus = async () => {
    if (!selectedRegistration || !action) return;
    const { db } = getFirebase();

    const docRef = doc(db, 'registrations', selectedRegistration.id);
    try {
        await updateDoc(docRef, {
            status: action
        });
        toast({
            title: "Status Berhasil Diubah",
            description: `Status pendaftaran untuk ${selectedRegistration.fullName} telah diubah menjadi ${action}.`,
        });
    } catch (error) {
        console.error("Error updating status: ", error);
        toast({
            variant: "destructive",
            title: "Gagal Mengubah Status",
            description: "Terjadi kesalahan saat memperbarui status pendaftar.",
        });
    } finally {
        setSelectedRegistration(null);
        setAction(null);
    }
  };

  const getStatusVariant = (status: Status) => {
    switch (status) {
      case 'Lulus Seleksi':
        return 'default';
      case 'Tidak Lulus Seleksi':
        return 'destructive';
      case 'Verifikasi Ulang':
        return 'outline';
      default:
        return 'secondary';
    }
  };
  
  const statusActions: Status[] = ['Menunggu Verifikasi', 'Berkas Diterima', 'Verifikasi Ulang', 'Lulus Seleksi', 'Tidak Lulus Seleksi'];


  return (
    <>
    <div className="space-y-6">
      <div className="flex items-center">
        <div className="flex-1">
          <h1 className="text-lg font-semibold md:text-2xl font-headline">Manajemen PPDB</h1>
          <p className="text-muted-foreground text-sm">
            Kelola data calon siswa baru yang mendaftar secara online.
          </p>
        </div>
      </div>
      <Card>
        <CardHeader className="flex-row items-center gap-4">
          <div className='flex-1'>
            <CardTitle>Daftar Pendaftar</CardTitle>
            <CardDescription>
                Total {loading ? 'memuat...' : `${filteredRegistrations.length} pendaftar.`}
            </CardDescription>
          </div>
          <div className="relative ml-auto flex-1 md:grow-0">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Cari nama atau asal sekolah..."
              className="w-full rounded-lg bg-background pl-8 md:w-[200px] lg:w-[320px]"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            />
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nama Lengkap</TableHead>
                <TableHead className="hidden sm:table-cell">Asal Sekolah</TableHead>
                <TableHead className="hidden md:table-cell">Tanggal Daftar</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>
                  <span className="sr-only">Aksi</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                    <TableCell colSpan={5} className="text-center">Memuat data pendaftar...</TableCell>
                </TableRow>
              ) : filteredRegistrations.length > 0 ? (
                filteredRegistrations.map((reg) => (
                  <TableRow key={reg.id}>
                    <TableCell className="font-medium">{reg.fullName}</TableCell>
                    <TableCell className="hidden sm:table-cell">{reg.previousSchool}</TableCell>
                    <TableCell className="hidden md:table-cell">
                      {reg.registrationDate ? format(reg.registrationDate.toDate(), 'd MMM yyyy, HH:mm', { locale: id }) : '-'}
                    </TableCell>
                    <TableCell>
                      <Badge variant={getStatusVariant(reg.status)}>{reg.status}</Badge>
                    </TableCell>
                    <TableCell>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button aria-haspopup="true" size="icon" variant="ghost">
                                <MoreHorizontal className="h-4 w-4" />
                                <span className="sr-only">Toggle menu</span>
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => router.push(`/admin/ppdb/${reg.id}`)}>
                                    <Eye className="mr-2 h-4 w-4"/>
                                    Lihat Detail
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuLabel>Ubah Status</DropdownMenuLabel>
                                {statusActions.map(status => (
                                    <DropdownMenuItem key={status} onClick={() => { setSelectedRegistration(reg); setAction(status); }}>
                                        {status === 'Lulus Seleksi' && <CheckCircle className="mr-2 h-4 w-4 text-green-500"/>}
                                        {status === 'Tidak Lulus Seleksi' && <XCircle className="mr-2 h-4 w-4 text-red-500"/>}
                                        {status === 'Menunggu Verifikasi' && <Clock className="mr-2 h-4 w-4 text-yellow-500"/>}
                                        {status === 'Berkas Diterima' && <Users className="mr-2 h-4 w-4 text-blue-500"/>}
                                        {status === 'Verifikasi Ulang' && <RefreshCw className="mr-2 h-4 w-4 text-orange-500"/>}
                                        {status}
                                    </DropdownMenuItem>
                                ))}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="text-center">
                    Tidak ada data pendaftar yang cocok.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
    
    <AlertDialog open={!!(selectedRegistration && action)} onOpenChange={() => {setSelectedRegistration(null); setAction(null)}}>
        <AlertDialogContent>
            <AlertDialogHeader>
            <AlertDialogTitle>Konfirmasi Perubahan Status</AlertDialogTitle>
            <AlertDialogDescription>
                Anda akan mengubah status pendaftaran untuk <strong>{selectedRegistration?.fullName}</strong> menjadi <strong>{action}</strong>. Anda yakin?
            </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={handleUpdateStatus}>Lanjutkan</AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
    </AlertDialog>
    </>
  );
}
