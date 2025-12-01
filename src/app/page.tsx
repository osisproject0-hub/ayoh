"use client";

import Image from 'next/image';
import Link from 'next/link';
import { Newspaper, Building, ChevronRight, CalendarDays, Award, Target } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Header } from '@/app/header';
import { Footer } from '@/components/footer';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { useCollection, useDocument } from '@/hooks/use-firestore';
import { NewsArticle, Event, SchoolProfile, Achievement } from '@/types';
import { Skeleton } from '@/components/ui/skeleton';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

const sectionVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: {
      duration: 0.6,
      ease: "easeOut"
    }
  }
};

export default function Home() {
  const { data: news, loading: newsLoading } = useCollection<NewsArticle>('news', ['createdAt', 'desc'], 5);
  const { data: allEvents, loading: eventsLoading } = useCollection<Event>('events', ['startDate', 'asc']);
  const { data: achievements, loading: achievementsLoading } = useCollection<Achievement>('achievements', ['date', 'desc'], 6);
  const { data: profile, loading: profileLoading } = useDocument<SchoolProfile>('schoolProfile', 'main');

  const heroImage = PlaceHolderImages.find(p => p.id === 'hero-background');
  const schoolBuildingImage = PlaceHolderImages.find(p => p.id === 'school-building');

  const displayedNews = news.filter(n => n.status === 'Published').slice(0, 3);
  const upcomingEvents = allEvents.filter(e => e.startDate.toDate() >= new Date()).slice(0, 2);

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
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="relative z-10 text-center space-y-4 px-4"
          >
            <h1 className="text-4xl md:text-6xl font-extrabold font-headline tracking-tight">Selamat Datang di SMK LPPMRI 2 KEDUNGREJA</h1>
            <p className="text-lg md:text-xl max-w-3xl mx-auto text-primary-foreground/80">Membentuk Generasi Kompeten, Berkarakter, dan Siap Bersaing di Dunia Global.</p>
            <Button size="lg" asChild className="bg-accent text-accent-foreground hover:bg-accent/90">
              <Link href="/ppdb">Daftar Sekarang <ChevronRight className="ml-2 h-5 w-5" /></Link>
            </Button>
          </motion.div>
        </section>

        <motion.section 
          id="profil" 
          className="py-16 md:py-24 bg-background"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          variants={sectionVariants}
        >
          <div className="container grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <h2 className="text-3xl font-bold font-headline text-primary flex items-center gap-3"><Building className="h-8 w-8" /> Profil Sekolah</h2>
              {profileLoading ? (
                <div className="space-y-4">
                    <Skeleton className="h-6 w-1/4" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-5/6" />
                    <Skeleton className="h-6 w-1/4" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-5/6" />
                </div>
              ) : profile && (
                <div className="space-y-6">
                    <div>
                        <h3 className="text-xl font-semibold flex items-center gap-2 text-primary/90"><Target className="h-5 w-5"/> Visi</h3>
                        <p className="text-muted-foreground mt-2">{profile.visi}</p>
                    </div>
                    <div>
                        <h3 className="text-xl font-semibold flex items-center gap-2 text-primary/90"><Target className="h-5 w-5"/> Misi</h3>
                        <p className="text-muted-foreground mt-2 whitespace-pre-line">{profile.misi}</p>
                    </div>
                </div>
              )}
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
        </motion.section>

        <motion.section 
          id="berita" 
          className="py-16 md:py-24 bg-secondary/50"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={sectionVariants}
        >
          <div className="container">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold font-headline text-primary flex items-center justify-center gap-3"><Newspaper className="h-8 w-8" /> Berita Terkini</h2>
              <p className="text-muted-foreground mt-2 max-w-2xl mx-auto">Ikuti perkembangan dan kegiatan terbaru dari sekolah kami.</p>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
              {newsLoading ? (
                Array.from({ length: 3 }).map((_, i) => (
                    <Card key={i} className="overflow-hidden group">
                        <Skeleton className="w-full h-[225px]" />
                        <CardHeader>
                            <Skeleton className="h-6 w-3/4" />
                            <Skeleton className="h-4 w-1/2 mt-2" />
                        </CardHeader>
                        <CardContent>
                            <Skeleton className="h-8 w-32" />
                        </CardContent>
                    </Card>
                ))
              ) : displayedNews.length > 0 ? (
                 displayedNews.map((item) => (
                    <Card key={item.id} className="overflow-hidden group flex flex-col">
                      <Link href={`/news/${item.id}`} className="flex-grow flex flex-col">
                        <div className="aspect-video overflow-hidden">
                          {item.imageUrl && <Image
                            src={item.imageUrl}
                            alt={item.title}
                            width={600}
                            height={400}
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />}
                        </div>
                        <CardHeader className="flex-grow">
                          <CardTitle className="text-lg font-headline leading-snug">{item.title}</CardTitle>
                        </CardHeader>
                      </Link>
                      <CardContent>
                        <Button variant="link" asChild className="p-0 text-primary">
                            <Link href={`/news/${item.id}`}>
                                Baca Selengkapnya <ChevronRight className="ml-1 h-4 w-4" />
                            </Link>
                        </Button>
                      </CardContent>
                    </Card>
                ))
              ) : (
                <div className="md:col-span-3 text-center py-10 border border-dashed rounded-lg">
                    <h3 className="text-lg font-medium">Belum Ada Berita</h3>
                    <p className="text-muted-foreground text-sm mt-1">Belum ada berita yang dipublikasikan. Silakan periksa kembali nanti.</p>
                </div>
              )}
            </div>
          </div>
        </motion.section>

        <motion.section 
          id="events" 
          className="py-16 md:py-24 bg-background"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          variants={sectionVariants}
        >
            <div className="container">
                <div className="text-center mb-12">
                    <h2 className="text-3xl font-bold font-headline text-primary flex items-center justify-center gap-3"><CalendarDays className="h-8 w-8" /> Event Mendatang</h2>
                    <p className="text-muted-foreground mt-2 max-w-2xl mx-auto">Jangan lewatkan acara dan kegiatan penting sekolah.</p>
                </div>
                <div className="max-w-4xl mx-auto">
                    {eventsLoading ? (
                        <div className="space-y-4">
                            <Skeleton className="h-24 w-full" />
                            <Skeleton className="h-24 w-full" />
                        </div>
                    ) : upcomingEvents.length > 0 ? (
                        <ul className="space-y-6">
                            {upcomingEvents.map(event => (
                                <li key={event.id} className="flex items-center gap-6 p-4 border rounded-lg shadow-sm hover:shadow-md transition-shadow">
                                    <div className="flex flex-col items-center justify-center bg-primary text-primary-foreground rounded-md p-4 w-24 text-center">
                                        <span className="text-3xl font-bold">{format(event.startDate.toDate(), 'd')}</span>
                                        <span className="text-sm font-medium">{format(event.startDate.toDate(), 'MMM', { locale: id })}</span>
                                    </div>
                                    <div className="flex-1">
                                        <h3 className="font-headline font-semibold text-lg">{event.name}</h3>
                                        <p className="text-sm text-muted-foreground line-clamp-2">{event.description}</p>
                                        <p className="text-xs text-muted-foreground mt-1">Lokasi: {event.location}</p>
                                    </div>
                                    <Button variant="outline" size="sm" disabled>Lihat Detail</Button>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <div className="text-center py-10 border border-dashed rounded-lg">
                            <h3 className="text-lg font-medium">Belum Ada Event</h3>
                            <p className="text-muted-foreground text-sm mt-1">Silakan periksa kembali nanti untuk update terbaru.</p>
                        </div>
                    )}
                </div>
            </div>
        </motion.section>

        <motion.section 
          id="achievements" 
          className="py-16 md:py-24 bg-secondary/50"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={sectionVariants}
        >
            <div className="container">
                <div className="text-center mb-12">
                    <h2 className="text-3xl font-bold font-headline text-primary flex items-center justify-center gap-3"><Award className="h-8 w-8" /> Prestasi Terbaru</h2>
                    <p className="text-muted-foreground mt-2 max-w-2xl mx-auto">Apresiasi bagi siswa dan siswi yang telah mengharumkan nama sekolah.</p>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                    {achievementsLoading ? (
                        Array.from({ length: 6 }).map((_, i) => (
                            <Skeleton key={i} className="aspect-square w-full rounded-lg" />
                        ))
                    ) : achievements.length > 0 ? (
                        achievements.map(achievement => (
                            <div key={achievement.id} className="relative aspect-square group overflow-hidden rounded-lg">
                                <Image 
                                    src={achievement.proofUrl} 
                                    alt={achievement.title}
                                    fill
                                    className="object-cover transition-transform duration-300 group-hover:scale-110"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex items-end p-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                    <div className="text-white">
                                        <h4 className="font-bold text-sm line-clamp-2">{achievement.title}</h4>
                                        <p className="text-xs">{achievement.winnerName} - {achievement.level}</p>
                                    </div>
                                </div>
                            </div>
                        ))
                    ) : (
                      <div className="col-span-full text-center py-10 border border-dashed rounded-lg">
                          <h3 className="text-lg font-medium">Belum Ada Prestasi</h3>
                          <p className="text-muted-foreground text-sm mt-1">Data prestasi terbaru akan segera ditambahkan.</p>
                      </div>
                    )}
                </div>
            </div>
        </motion.section>

      </main>
      <Footer />
    </div>
  );
}
