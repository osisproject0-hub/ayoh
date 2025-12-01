"use client";

import { useParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { useDocument } from '@/hooks/use-firestore';
import { NewsArticle } from '@/types';
import { Header } from '@/app/header';
import { Footer } from '@/components/footer';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Calendar, User } from 'lucide-react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

export default function NewsDetailPage() {
  const { id: newsId } = useParams();
  const { data: newsItem, loading } = useDocument<NewsArticle>('news', newsId as string);

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      <main className="flex-1 py-12 md:py-20">
        <div className="container max-w-4xl mx-auto">
          {loading ? (
            <div className="space-y-6">
              <Skeleton className="h-12 w-3/4" />
              <div className="flex items-center gap-4">
                <Skeleton className="h-5 w-48" />
                <Skeleton className="h-5 w-32" />
              </div>
              <Skeleton className="w-full h-[450px] rounded-lg" />
              <div className="space-y-4 mt-6">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
              </div>
            </div>
          ) : newsItem ? (
            <article className="space-y-8">
              <div className="space-y-4">
                <h1 className="text-3xl md:text-4xl font-headline font-bold text-primary">{newsItem.title}</h1>
                <div className="flex items-center gap-6 text-sm text-muted-foreground">
                    {newsItem.createdAt && (
                        <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4" />
                            <span>{format(newsItem.createdAt.toDate(), 'd MMMM yyyy', { locale: id })}</span>
                        </div>
                    )}
                    {/* Placeholder for author, since authorId logic is not fully implemented yet */}
                    <div className="flex items-center gap-2">
                        <User className="h-4 w-4" />
                        <span>Oleh Admin</span>
                    </div>
                </div>
              </div>

              <div className="relative w-full aspect-video rounded-lg overflow-hidden shadow-lg">
                <Image
                  src={newsItem.imageUrl}
                  alt={newsItem.title}
                  fill
                  className="object-cover"
                  priority
                />
              </div>

              <div
                className="prose max-w-none text-foreground/90"
                dangerouslySetInnerHTML={{ __html: newsItem.content }}
              />
            </article>
          ) : (
            <div className="text-center py-20">
              <h2 className="text-2xl font-bold">Berita tidak ditemukan</h2>
              <p className="text-muted-foreground mt-2">Maaf, kami tidak dapat menemukan berita yang Anda cari.</p>
              <Button asChild className="mt-6">
                <Link href="/">Kembali ke Homepage</Link>
              </Button>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
