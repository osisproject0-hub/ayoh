"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search } from 'lucide-react';

export default function CheckStatusPage() {
    const [registrationId, setRegistrationId] = useState('');
    const router = useRouter();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (registrationId.trim()) {
            router.push(`/ppdb/status/${registrationId.trim()}`);
        }
    }

    return (
        <div className="flex flex-col min-h-screen bg-background">
            <Header />
            <main className="flex-1 py-20">
                <div className="container max-w-2xl mx-auto">
                    <Card>
                        <CardHeader className="text-center">
                            <CardTitle className="text-2xl font-headline">Cek Status Pendaftaran</CardTitle>
                            <CardDescription>Masukkan ID Pendaftaran Anda untuk melihat status terbaru.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleSubmit} className="flex items-center gap-4">
                                <div className="flex-1 space-y-2">
                                    <Label htmlFor="registration-id" className="sr-only">ID Pendaftaran</Label>
                                    <Input 
                                        id="registration-id" 
                                        placeholder="Contoh: a1B2c3D4e5f6G7h8"
                                        value={registrationId}
                                        onChange={(e) => setRegistrationId(e.target.value)}
                                        required
                                    />
                                </div>
                                <Button type="submit">
                                    <Search className="h-4 w-4 mr-2" />
                                    Cari
                                </Button>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            </main>
            <Footer />
        </div>
    );
}

    