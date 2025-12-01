import { School, Phone, Mail, MapPin } from 'lucide-react';

export function Footer() {
  return (
    <footer id="kontak" className="bg-primary text-primary-foreground">
      <div className="container py-12 grid md:grid-cols-3 gap-8">
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <School className="h-8 w-8" />
            <h3 className="text-xl font-headline font-bold">SMK LPPMRI 2 KEDUNGREJA</h3>
          </div>
          <p className="text-sm text-primary-foreground/80">Mencetak generasi unggul, berkarakter, dan siap kerja.</p>
        </div>
        <div className="space-y-4">
          <h3 className="text-lg font-headline font-semibold">Tautan Cepat</h3>
          <ul className="space-y-2 text-sm">
            <li><a href="/#profil" className="hover:text-accent">Profil Sekolah</a></li>
            <li><a href="/#berita" className="hover:text-accent">Berita Terbaru</a></li>
            <li><a href="/login" className="hover:text-accent">Login Admin</a></li>
          </ul>
        </div>
        <div className="space-y-4">
          <h3 className="text-lg font-headline font-semibold">Hubungi Kami</h3>
          <ul className="space-y-2 text-sm">
            <li className="flex items-start gap-3">
              <MapPin className="h-5 w-5 mt-1 shrink-0" />
              <span>Jl. Raya Tambaksari No.1A, Kedungreja, Cilacap, Jawa Tengah 53263</span>
            </li>
            <li className="flex items-center gap-3">
              <Phone className="h-5 w-5 shrink-0" />
              <span>(0280) 1234567</span>
            </li>
            <li className="flex items-center gap-3">
              <Mail className="h-5 w-5 shrink-0" />
              <span>info@smklppmri2.sch.id</span>
            </li>
          </ul>
        </div>
      </div>
      <div className="bg-primary/80">
        <div className="container py-4 text-center text-sm text-primary-foreground/60">
          © {new Date().getFullYear()} SMK LPPMRI 2 KEDUNGREJA. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
