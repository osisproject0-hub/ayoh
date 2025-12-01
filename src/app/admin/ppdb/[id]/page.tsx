
"use client";

import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useDocument, useCollection } from '@/hooks/use-firestore';
import { Registration, UploadedFile } from '@/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, CheckCircle, Clock, RefreshCw, XCircle, Users, FileText, Download, ArrowLeft } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { Button } from '@/components/ui/button';

export default function RegistrationDetailPage() {
    const { id: registrationId } = useParams();
    const router = useRouter();
    const { data: registration, loading } = useDocument<Registration>('registrations', registrationId as string);
    const { data: files, loading: filesLoading } = useCollection<UploadedFile>(`registrations/${registrationId}/uploadedFiles`);

    const uploadedFiles = files[0];
    const formPayload = registration?.formPayload as any;

    if (loading) {
        return (
            <div className="space-y-6">
                <Skeleton className="h-10 w-48" />
                <Skeleton className="w-full h-96" />
                <Skeleton className="w-full h-64" />
            </div>
        )
    }

    if (!registration) {
        return (
            <Card>
                <CardHeader>
                    <AlertCircle className="h-12 w-12 text-destructive mx-auto" />
                    <CardTitle className="mt-4 text-center">Data Pendaftar Tidak Ditemukan</CardTitle>
                </CardHeader>
                <CardContent className="text-center">
                    <Button onClick={() => router.push('/admin/ppdb')}>
                        <ArrowLeft className="mr-2" />
                        Kembali ke Daftar PPDB
                    </Button>
                </CardContent>
            </Card>
        )
    }

    return (
         <div className="space-y-6">
            <Button variant="outline" onClick={() => router.back()}>
                <ArrowLeft className="mr-2"/>
                Kembali
            </Button>
            <div className="grid gap-6 md:grid-cols-3">
                <div className="md:col-span-2 space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Detail Formulir Pendaftaran</CardTitle>
                            <CardDescription>Data lengkap yang diisi oleh calon siswa.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                                <InfoItem label="Nama Lengkap" value={formPayload?.fullName} />
                                <InfoItem label="Jenis Kelamin" value={formPayload?.gender} />
                                <InfoItem label="Tempat, Tanggal Lahir" value={`${formPayload?.birthPlace}, ${formPayload?.birthDate ? format(new Date(formPayload.birthDate), 'd MMMM yyyy', { locale: id }) : ''}`} />
                                <InfoItem label="Alamat" value={formPayload?.address} className="md:col-span-2"/>
                                <InfoItem label="Asal Sekolah" value={formPayload?.previousSchool} />
                                <InfoItem label="Tahun Lulus" value={formPayload?.graduationYear} />
                                <InfoItem label="Nama Orang Tua" value={formPayload?.parentName} />
                                <InfoItem label="Pekerjaan Orang Tua" value={formPayload?.parentJob} />
                                <InfoItem label="No. HP/WA" value={formPayload?.contact} className="md:col-span-2"/>
                                <InfoItem label="Pilihan Jurusan 1" value={formPayload?.majorChoice1} />
                                <InfoItem label="Pilihan Jurusan 2" value={formPayload?.majorChoice2} />
                            </div>
                        </CardContent>
                    </Card>
                </div>
                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Status Pendaftaran</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                             <Badge variant={registration.status === 'Lulus Seleksi' ? 'default' : registration.status === 'Tidak Lulus Seleksi' ? 'destructive' : 'secondary'} className="text-base w-full justify-center py-2">
                                {registration.status}
                             </Badge>
                             <p className="text-xs text-muted-foreground text-center">Update status pendaftar melalui halaman daftar PPDB.</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                           <CardTitle>Dokumen Terunggah</CardTitle>
                        </CardHeader>
                        <CardContent>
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
                                {uploadedFiles.ijazahUrl ? <FileItem label="Ijazah/SKL" url={uploadedFiles.ijazahUrl} /> : <li className="text-muted-foreground text-xs italic">Ijazah/SKL tidak diunggah.</li>}
                            </ul>
                        ) : (
                            <p className="text-muted-foreground text-sm">Tidak ada dokumen yang diunggah.</p>
                        )}
                        </CardContent>
                    </Card>
                </div>
            </div>
         </div>
    )
}

function InfoItem({ label, value, className }: { label: string, value: string, className?: string }) {
    if (!value) return null;
    return (
        <div className={className}>
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="font-medium">{value}</p>
        </div>
    )
}

function FileItem({ label, url }: { label: string, url: string }) {
    return (
        <li className="flex items-center justify-between p-2 rounded-md hover:bg-secondary">
            <span className="font-medium">{label}</span>
            <Button size="sm" variant="ghost" asChild>
                <a href={url} target="_blank" rel="noopener noreferrer">
                    <Download className="mr-2 h-4 w-4"/>
                    Unduh
                </a>
            </Button>
        </li>
    )
}
