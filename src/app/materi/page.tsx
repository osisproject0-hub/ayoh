"use client";

import { useCollection } from '@/hooks/use-firestore';
import { LearningMaterial } from '@/types';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { BookMarked, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';


export default function MateriPage() {
  const { data: materials, loading } = useCollection<LearningMaterial>('learningMaterials', ['subject', 'asc']);

  // Group materials by subject
  const groupedMaterials = materials.reduce((acc, material) => {
    const { subject } = material;
    if (!acc[subject]) {
      acc[subject] = [];
    }
    acc[subject].push(material);
    return acc;
  }, {} as Record<string, LearningMaterial[]>);

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      <main className="flex-1 py-12 md:py-20">
        <div className="container max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-3xl md:text-4xl font-headline font-bold text-primary">Materi Pembelajaran</h1>
            <p className="text-muted-foreground mt-2 max-w-2xl mx-auto">
              Akses dan unduh materi pelajaran yang telah disediakan oleh guru untuk menunjang proses belajar Anda.
            </p>
          </div>

          {loading ? (
            <div className="space-y-4">
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </div>
          ) : Object.keys(groupedMaterials).length > 0 ? (
            <Accordion type="single" collapsible className="w-full space-y-4">
              {Object.entries(groupedMaterials).map(([subject, items]) => (
                <AccordionItem key={subject} value={subject} className="border bg-card rounded-lg shadow-sm">
                  <AccordionTrigger className="px-6 py-4 text-lg font-headline hover:no-underline">
                    {subject}
                  </AccordionTrigger>
                  <AccordionContent className="px-6 pb-4">
                    <ul className="space-y-3">
                      {items.map(material => (
                        <li key={material.id} className="flex items-center justify-between p-3 rounded-md border bg-background/50">
                          <div className="flex items-center gap-4">
                            <BookMarked className="h-5 w-5 text-primary"/>
                            <div>
                                <p className="font-semibold">{material.title}</p>
                                <p className="text-sm text-muted-foreground">{material.chapter}</p>
                            </div>
                          </div>
                          <Button size="sm" variant="ghost" asChild>
                            <a href={material.fileUrl} target="_blank" rel="noopener noreferrer">
                                <Download className="h-4 w-4 mr-2"/>
                                Unduh
                            </a>
                          </Button>
                        </li>
                      ))}
                    </ul>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          ) : (
            <div className="text-center py-20 border border-dashed rounded-lg">
              <h2 className="text-xl font-semibold">Belum Ada Materi</h2>
              <p className="text-muted-foreground mt-2">Saat ini belum ada materi yang diunggah. Silakan periksa kembali nanti.</p>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
