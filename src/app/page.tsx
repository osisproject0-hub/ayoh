"use client";

import Image from 'next/image';
import Link from 'next/link';
import { Newspaper, Building, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { useCollection } from '@/hooks/use-firestore';
import { NewsArticle } from '@/types';
import { Skeleton } from '@/components/ui/skeleton';

export default function Home() {
  const { data: news, loading } = useCollection<NewsArticle>('news');
  const heroImage = PlaceHolderImages.find(p => p.id === 'hero-background');
  const schoolBuildingImage = PlaceHolderImages.find(p => p.id === 'school-building');

  const displayedNews = news.filter(n => n.status === 'Published').slice(0, 3);

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1">
        <section className="relative h-[60vh] md:h-[80vh] flex items-center justify-center text-white">
          {heroImage && <Image
            src={heroImage.imageUrl}
            alt={heroImage.description}
            data-ai-hint={heroImage.imageHint}
            fill
            className="object-cover"
            priority
          />}
          <div className="absolute inset-0 bg-primary/70" />
          <div className="relative z-10 text-center space-y-4 px-4">
            <h1 className="text-4xl md:text-6xl font-extrabold font-headline tracking-tight">Selamat Datang di SMK LPPMRI 2 KEDUNGREJA</h1>
            <p className="text-lg md:text-xl max-w-3xl mx-auto text-primary-foreground/80">Membentuk Generasi Kompeten, Berkarakter, dan Siap Bersaing di Dunia Global.</p>
            <Button size="lg" variant="accent" asChild className="bg-accent text-accent-foreground hover:bg-accent/90">
              <Link href="/#profil">Jelajahi Lebih Lanjut <ChevronRight className="ml-2 h-5 w-5" /></Link>
            </Button>
          </div>
        </section>

        <section id="profil" className="py-16 md:py-24 bg-background">
          <div className="container grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-4">
              <h2 className="text-3xl font-bold font-headline text-primary flex items-center gap-3"><Building className="h-8 w-8" /> Profil Sekolah</h2>
              <p className="text-muted-foreground">
                SMK LPPMRI 2 Kedungreja adalah lembaga pendidikan kejuruan yang berkomitmen untuk menyediakan pendidikan berkualitas yang relevan dengan kebutuhan industri. Dengan fasilitas modern, kurikulum terkini, dan tenaga pengajar profesional, kami siap mengantarkan siswa-siswi menjadi tenaga kerja yang handal dan berdaya saing tinggi.
              </p>
              <p className="text-muted-foreground">
                Kami menawarkan berbagai program keahlian yang dirancang untuk membekali siswa dengan pengetahuan teoretis dan keterampilan praktis yang mendalam.
              </p>
              <Button variant="outline">Lihat Program Keahlian</Button>
            </div>
            <div className="rounded-lg overflow-hidden shadow-lg">
              {schoolBuildingImage && <Image
                src={schoolBuildingImage.imageUrl}
                alt={schoolBuildingImage.description}
                data-ai-hint={schoolBuildingImage.imageHint}
                width={800}
                height={600}
                className="w-full h-auto object-cover"
              />}
            </div>
          </div>
        </section>

        <section id="berita" className="py-16 md:py-24 bg-secondary/50">
          <div className="container">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold font-headline text-primary flex items-center justify-center gap-3"><Newspaper className="h-8 w-8" /> Berita & Pengumuman</h2>
              <p className="text-muted-foreground mt-2 max-w-2xl mx-auto">Ikuti perkembangan dan kegiatan terbaru dari sekolah kami.</p>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
              {loading ? (
                Array.from({ length: 3 }).map((_, i) => (
                    <Card key={i} className="overflow-hidden group">
                        <Skeleton className="w-full h-[225px]" />
                        <CardHeader>
                            <Skeleton className="h-6 w-3/4" />
                            <Skeleton className="h-6 w-1/2" />
                        </CardHeader>
                        <CardContent>
                            <Skeleton className="h-8 w-32" />
                        </CardContent>
                    </Card>
                ))
              ) : displayedNews.map((item) => (
                <Card key={item.id} className="overflow-hidden group">
                  <div className="aspect-w-16 aspect-h-9 overflow-hidden">
                    {item.imageUrl && <Image
                      src={item.imageUrl}
                      alt={item.title}
                      width={600}
                      height={400}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />}
                  </div>
                  <CardHeader>
                    <CardTitle className="text-lg font-headline leading-snug h-16">{item.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Button variant="link" className="p-0 text-primary">
                      Baca Selengkapnya <ChevronRight className="ml-1 h-4 w-4" />
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
            <div className="text-center mt-12">
              <Button>Lihat Semua Berita</Button>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
