
"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { School, LogIn, AlertTriangle, Loader2 } from 'lucide-react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { getFirebase, useUser } from '@/firebase';

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();
  const { user, loading } = useUser();

  useEffect(() => {
    if (!loading && user) {
        switch (user.role) {
            case 'admin':
                router.replace('/admin');
                break;
            case 'teacher':
                router.replace('/teacher');
                break;
            case 'student':
                router.replace('/student');
                break;
            default:
                router.replace('/'); // Fallback to homepage
                break;
        }
    }
  }, [user, loading, router]);


  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    try {
      const { auth } = getFirebase();
      await signInWithEmailAndPassword(auth, email, password);
      // The useUser hook will handle redirection
    } catch (err: any) {
      switch (err.code) {
        case 'auth/user-not-found':
          setError('Email tidak terdaftar.');
          break;
        case 'auth/wrong-password':
          setError('Password yang Anda masukkan salah.');
          break;
        case 'auth/invalid-credential':
           setError('Email atau password salah. Silakan coba lagi.');
           break;
        case 'auth/configuration-not-found':
          setError('Firebase Authentication belum dikonfigurasi. Hubungi administrator sistem.');
          break;
        default:
          setError('Terjadi kesalahan saat login. Silakan coba lagi nanti.');
          console.error(err);
          break;
      }
      setIsSubmitting(false);
    }
  };
  
  if (loading || user) {
      return (
        <div className="flex items-center justify-center min-h-screen bg-secondary/50">
            <div className="flex flex-col items-center gap-4">
                <Loader2 className="animate-spin h-12 w-12 text-primary"/>
                <p className="text-muted-foreground">Mengalihkan ke dasbor Anda...</p>
            </div>
        </div>
      )
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-secondary/50">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <Link href="/" className="inline-block mx-auto mb-4">
            <School className="h-12 w-12 text-primary" />
          </Link>
          <CardTitle className="text-2xl font-headline">Portal Login</CardTitle>
          <CardDescription>Masuk ke akun Anda (Admin/Guru/Siswa).</CardDescription>
        </CardHeader>
        <form onSubmit={handleLogin}>
          <CardContent className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>Login Gagal</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="email@example.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isSubmitting}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                required
                placeholder="********"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isSubmitting}
              />
            </div>
          </CardContent>
          <CardFooter className="flex-col gap-4">
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? <><Loader2 className="animate-spin mr-2" /> Memproses...</> : <><LogIn className="mr-2 h-4 w-4" /> Masuk</>}
            </Button>
            <div className="text-center text-sm">
              Belum punya akun?{" "}
              <Link href="/signup" className="underline text-primary">
                Daftar di sini
              </Link>
            </div>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
