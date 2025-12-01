"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Newspaper, Megaphone, Users, UserCheck } from 'lucide-react';
import { useCollection } from "@/hooks/use-firestore";
import { NewsArticle, Announcement, Registration } from "@/types";

export default function AdminDashboard() {
  const { data: news, loading: newsLoading } = useCollection<NewsArticle>('news');
  const { data: announcements, loading: announcementsLoading } = useCollection<Announcement>('announcements');
  const { data: registrations, loading: registrationsLoading } = useCollection<Registration>('registrations');
  
  // Hardcoded for now as we don't have a users collection with roles being dynamically counted.
  const { data: users, loading: usersLoading } = useCollection('users');
  const totalAdmins = users.filter(u => u.role === 'admin').length;

  return (
    <>
      <div className="flex items-center">
        <h1 className="text-lg font-semibold md:text-2xl font-headline">Dashboard</h1>
      </div>
      <div
        className="flex flex-1 items-start justify-start rounded-lg border border-dashed shadow-sm p-4 md:p-8"
      >
        <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4 w-full">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Berita</CardTitle>
                    <Newspaper className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{newsLoading ? '...' : news.length}</div>
                    <p className="text-xs text-muted-foreground">artikel berita telah dipublikasikan</p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Pengumuman Aktif</CardTitle>
                    <Megaphone className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{announcementsLoading ? '...' : announcements.filter(a => a.status === 'Active').length}</div>
                    <p className="text-xs text-muted-foreground">dari total {announcementsLoading ? '...' : announcements.length} pengumuman</p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Pendaftar PPDB</CardTitle>
                    <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{registrationsLoading ? '...' : registrations.length}</div>
                    <p className="text-xs text-muted-foreground">total calon siswa baru</p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Admin</CardTitle>
                    <UserCheck className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{usersLoading ? '...' : totalAdmins}</div>
                    <p className="text-xs text-muted-foreground">pengguna dengan hak akses admin</p>
                </CardContent>
            </Card>
        </div>
      </div>
    </>
  );
}
