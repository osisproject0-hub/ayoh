"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Briefcase } from 'lucide-react';

export default function PortfolioAdminPage() {

  return (
    <div className="space-y-6">
       <div className="flex items-center">
            <div className="flex-1">
                <h1 className="text-lg font-semibold md:text-2xl font-headline">Manajemen E-Portfolio</h1>
                <p className="text-muted-foreground text-sm">Kelola dan lihat portfolio yang dibuat oleh siswa.</p>
            </div>
        </div>
        <Card>
            <CardHeader>
                <CardTitle>Portfolio Siswa</CardTitle>
                <CardDescription>
                    Fitur ini sedang dalam pengembangan.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="flex flex-col items-center justify-center text-center border-2 border-dashed rounded-lg p-12">
                    <Briefcase className="h-16 w-16 text-muted-foreground mb-4" />
                    <h2 className="text-xl font-semibold">Segera Hadir</h2>
                    <p className="text-muted-foreground mt-2 max-w-sm">
                        Halaman untuk mengelola, meninjau, dan memberikan endorsement pada portfolio siswa akan segera tersedia di sini.
                    </p>
                </div>
            </CardContent>
        </Card>
    </div>
  );
}
