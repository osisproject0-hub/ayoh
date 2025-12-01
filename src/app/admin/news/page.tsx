import { PlusCircle } from 'lucide-react';
import Image from 'next/image';
import {
  MoreHorizontal
} from "lucide-react"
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
import { PlaceHolderImages } from '@/lib/placeholder-images';

const mockNews = [
    { id: '1', title: 'Prestasi Gemilang Siswa di Lomba Kompetensi Siswa Tingkat Nasional', createdAt: '2023-10-26', status: 'Published', imageUrl: PlaceHolderImages.find(p => p.id === 'news-1')?.imageUrl },
    { id: '2', title: 'Kegiatan Class Meeting Meriahkan Akhir Semester', createdAt: '2023-10-20', status: 'Published', imageUrl: PlaceHolderImages.find(p => p.id === 'news-2')?.imageUrl },
    { id: '3', title: 'Workshop Peningkatan Keterampilan Guru di Era Digital', createdAt: '2023-10-15', status: 'Draft', imageUrl: PlaceHolderImages.find(p => p.id === 'news-3')?.imageUrl },
]

export default function NewsPage() {
    return (
        <div className="space-y-6">
            <div className="flex items-center">
                <div className="flex-1">
                    <h1 className="text-lg font-semibold md:text-2xl font-headline">Manajemen Berita</h1>
                    <p className="text-muted-foreground text-sm">Buat, edit, dan kelola semua berita sekolah di sini.</p>
                </div>
                <Button>
                    <PlusCircle className="h-4 w-4 mr-2" />
                    Tambah Berita
                </Button>
            </div>
            <Card>
                <CardHeader>
                    <CardTitle>Daftar Berita</CardTitle>
                    <CardDescription>
                        Total {mockNews.length} berita.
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
                            {mockNews.map(newsItem => (
                                <TableRow key={newsItem.id}>
                                    <TableCell className="hidden sm:table-cell">
                                        <Image
                                            alt="News image"
                                            className="aspect-square rounded-md object-cover"
                                            height="64"
                                            src={newsItem.imageUrl || "https://picsum.photos/seed/news_thumb/64/64"}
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
                                        {newsItem.createdAt}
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
                                            <DropdownMenuItem>Edit</DropdownMenuItem>
                                            <DropdownMenuItem>Delete</DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
