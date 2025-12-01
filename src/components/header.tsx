import Link from 'next/link';
import { School } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 items-center">
        <Link href="/" className="flex items-center gap-2 mr-6">
          <School className="h-6 w-6 text-primary" />
          <span className="font-bold font-headline text-lg text-primary">SMK LPPMRI 2</span>
        </Link>
        <nav className="flex items-center gap-6 text-sm flex-1">
          <Link href="/#profil" className="transition-colors hover:text-foreground/80 text-foreground/60">Profil</Link>
          <Link href="/#berita" className="transition-colors hover:text-foreground/80 text-foreground/60">Berita</Link>
          <Link href="/materi" className="transition-colors hover:text-foreground/80 text-foreground/60">Materi</Link>
          <Link href="/ppdb" className="transition-colors hover:text-foreground/80 text-foreground/60 font-semibold text-accent-foreground">PPDB</Link>
          <Link href="/#kontak" className="transition-colors hover:text-foreground/80 text-foreground/60">Kontak</Link>
        </nav>
        <div className="flex items-center gap-4">
          <Button asChild>
            <Link href="/login">Admin Login</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
