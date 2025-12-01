
"use client";

import Link from 'next/link';
import { School, Menu, LayoutDashboard } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet"
import { useAuth } from '@/hooks/use-auth';

const navLinks = [
    { href: "/#profil", label: "Profil" },
    { href: "/#berita", label: "Berita" },
    { href: "/materi", label: "Materi" },
    { href: "/tugas", label: "Tugas" },
    { href: "/ppdb", label: "PPDB" },
    { href: "/ppdb/status", label: "Status PPDB" },
    { href: "/#kontak", label: "Kontak" },
];

export function Header() {
  const { user } = useAuth();

  const getDashboardLink = () => {
    if (!user) return "/login";
    switch (user.role) {
      case 'admin':
        return '/admin';
      case 'teacher':
        return '/teacher';
      case 'student':
        return '/student';
      default:
        return '/';
    }
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        <Link href="/" className="flex items-center gap-2 mr-6">
          <School className="h-7 w-7 text-primary" />
          <span className="font-bold font-headline text-xl text-primary">SMK LPPMRI 2</span>
        </Link>
        <nav className="hidden md:flex items-center gap-6 text-sm flex-1">
            {navLinks.map(link => (
                <Link key={link.href} href={link.href} className="transition-colors hover:text-foreground/80 text-muted-foreground">
                    {link.label}
                </Link>
            ))}
        </nav>
        <div className="flex items-center gap-4 ml-auto">
          <Button asChild>
            {user ? (
                <Link href={getDashboardLink()}>
                    <LayoutDashboard className="mr-2 h-4 w-4"/>
                    Dasbor Saya
                </Link>
            ) : (
                <Link href="/login">Login</Link>
            )}
          </Button>
          <div className="md:hidden">
            <Sheet>
                <SheetTrigger asChild>
                    <Button variant="outline" size="icon">
                        <Menu className="h-5 w-5"/>
                        <span className="sr-only">Buka Menu</span>
                    </Button>
                </SheetTrigger>
                <SheetContent side="left">
                    <div className="flex flex-col gap-6 pt-10">
                        {navLinks.map(link => (
                            <Link key={link.href} href={link.href} className="text-lg font-medium hover:text-primary">
                                {link.label}
                            </Link>
                        ))}
                    </div>
                </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}
