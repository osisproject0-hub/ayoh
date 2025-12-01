"use client";

import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useDocument, useCollection } from '@/hooks/use-firestore';
import { Registration, UploadedFile } from '@/types';
import { Header } from '@/app/header';
import { Footer } from '@/components/footer';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, CheckCircle, Clock, RefreshCw, XCircle, Users, FileText, Download } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { Button } from '@/components/ui/button';

export default function RegistrationStatusPage() {
    const { id: registrationId } = useParams();
    const { data: registration, loading } = useDocument<Registration>('registrations', registrationId as string);
    const { data: files, loading: filesLoading } = useCollection<UploadedFile>(`registrations/${registrationId}/uploadedFiles`);

    const uploadedFiles = files[0];

    const getStatusInfo = (status: Registration['status']) => {
        switch (status) {
            case 'Menunggu Verifikasi':
                return { icon: Clock, color: 'text-yellow-500', bgColor: 'bg-yellow-50', description: 'Data Anda telah kami terima dan sedang dalam antrian untuk diverifikasi oleh tim kami.' };
            case 'Berkas Diterima':
                return { icon: Users, color: 'text-blue-500', bgColor: 'bg-blue-50', description: 'Berkas Anda telah diterima dan akan segera diperiksa kelengkapannya.' };
            case 'Verifikasi Ulang':
                return { icon: RefreshCw, color: 'text-orange-500', bgColor: 'bg-orange-50', description: 'Ada beberapa data yang perlu diperbaiki. Silakan periksa kembali formulir Anda atau hubungi panitia.' };
            case 'Lulus Seleksi':
                return { icon: CheckCircle, color: 'text-green-500', bgColor: 'bg-green-50', description: 'Selamat! Anda dinyatakan lulus seleksi. Informasi mengenai langkah selanjutnya akan segera kami sampaikan.' };
            case 'Tidak Lulus Seleksi':
                return { icon: XCircle, color: 'text-red-500', bgColor: 'bg-red-50', description: 'Mohon maaf, Anda belum lulus seleksi. Tetap semangat dan jangan putus asa.' };
            default:
                return { icon: AlertCircle, color: 'text-gray-500', bgColor: 'bg-gray-50', description: 'Status tidak diketahui.' };
        }
    }

    const getStatusVariant = (status: Registration['status']) => {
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

    if (loading) {
        return (
            <div className="flex flex-col min-h-screen">
                <Header />
                <main className="flex-1 py-20">
                    <div className="container max-w-3xl mx-auto">
                        <Skeleton className="w-full h-96" />
                    </div>
                </main>
                <Footer />
            </div>
        )
    }

    if (!registration) {
        return (
             <div className="flex flex-col min-h-screen">
                <Header />
                <main className="flex-1 py-20">
                    <div className="container max-w-3xl mx-auto text-center">
                        <Card>
                            <CardHeader>
                                <AlertCircle className="h-12 w-12 text-destructive mx-auto" />
                                <CardTitle className="mt-4">Data Tidak Ditemukan</CardTitle>
                                <CardDescription>ID Pendaftaran yang Anda masukkan tidak valid atau tidak ditemukan. Pastikan Anda telah memasukkan ID yang benar.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <Button asChild>
                                    <Link href="/ppdb/status">Cari Ulang</Link>
                                </Button>
                            </CardContent>
                        </Card>
                    </div>
                </main>
                <Footer />
            </div>
        )
    }

    const { icon: StatusIcon, color, bgColor, description } = getStatusInfo(registration.status);

    return (
         <div className="flex flex-col min-h-screen bg-secondary/30">
            <Header />
            <main className="flex-1 py-12 md:py-20">
                <div className="container max-w-4xl mx-auto">
                    <Card className="shadow-lg">
                        <CardHeader>
                            <div className="flex flex-col md:flex-row md:items-start md:gap-6">
                                <div className={`p-3 rounded-full w-fit h-fit ${bgColor}`}>
                                    <StatusIcon className={`h-8 w-8 ${color}`} />
                                </div>
                                <div className="flex-1 mt-4 md:mt-0">
                                    <Badge variant={getStatusVariant(registration.status)} className="text-sm">{registration.status}</Badge>
                                    <CardTitle className="text-2xl md:text-3xl mt-2">Status Pendaftaran Anda</CardTitle>
                                    <CardDescription className="mt-1">{description}</CardDescription>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="border-t pt-6 grid md:grid-cols-2 gap-8">
                                <div>
                                    <h3 className="flex items-center gap-2 font-semibold mb-4 text-lg">
                                        <FileText className="h-5 w-5"/>
                                        Detail Pendaftaran
                                    </h3>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 text-sm">
                                        <div>
                                            <p className="text-muted-foreground">ID Pendaftaran</p>
                                            <p className="font-mono">{registration.id}</p>
                                        </div>
                                        <div>
                                            <p className="text-muted-foreground">Tanggal Daftar</p>
                                            <p>{registration.registrationDate ? format(registration.registrationDate.toDate(), 'd MMMM yyyy, HH:mm', { locale: id }) : '-'}</p>
                                        </div>
                                        <div>
                                            <p className="text-muted-foreground">Nama Lengkap</p>
                                            <p className="font-semibold">{registration.fullName}</p>
                                        </div>
                                        <div>
                                            <p className="text-muted-foreground">Asal Sekolah</p>
                                            <p>{registration.previousSchool}</p>
                                        </div>
                                    </div>
                                </div>
                                <div>
                                    <h3 className="flex items-center gap-2 font-semibold mb-4 text-lg">
                                        <Download className="h-5 w-5"/>
                                        Dokumen Terunggah
                                    </h3>
                                    {filesLoading ? (
                                        <div className="space-y-2">
                                            <Skeleton className="h-8 w-full" />
                                            <Skeleton className="h-8 w-full" />
                                            <Skeleton className="h-8 w-full" />
                                        </div>
                                    ) : uploadedFiles ? (
                                        <ul className="space-y-2 text-sm">
                                            {uploadedFiles.kkUrl && <FileItem label="Kartu Keluarga" url={uploadedFiles.kkUrl} />}
                                            {uploadedFiles.aktaUrl && <FileItem label="Akta Kelahiran" url={uploadedFiles.aktaUrl} />}
                                            {uploadedFiles.ijazahUrl ? <FileItem label="Ijazah/SKL" url={uploadedFiles.ijazahUrl} /> : <p className="text-muted-foreground text-xs">Ijazah/SKL tidak diunggah.</p>}
                                        </ul>
                                    ) : (
                                        <p className="text-muted-foreground text-sm">Tidak ada dokumen yang diunggah.</p>
                                    )}
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </main>
            <Footer />
        </div>
    )
}

function FileItem({ label, url }: { label: string, url: string }) {
    return (
        <li className="flex items-center justify-between">
            <span className="font-medium">{label}</span>
            <Button size="sm" variant="ghost" asChild>
                <a href={url} target="_blank" rel="noopener noreferrer">
                    Lihat File
                </a>
            </Button>
        </li>
    )
}
