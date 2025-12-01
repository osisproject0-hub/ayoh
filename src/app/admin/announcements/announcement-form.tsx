
"use client";

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Announcement } from '@/types';
import { getFirebase } from '@/lib/firebase';
import { doc, setDoc, serverTimestamp, collection } from 'firebase/firestore';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import {
  suggestTitle,
  draftFromKeywords,
  proofread,
} from '@/ai/flows/content-assistant-flow';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Wand2, SpellCheck, Clapperboard, Loader2 } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

const announcementSchema = z.object({
  title: z.string().min(1, 'Judul tidak boleh kosong'),
  content: z.string().min(1, 'Konten tidak boleh kosong'),
  status: z.enum(['Active', 'Archived']),
});

type AnnouncementFormValues = z.infer<typeof announcementSchema>;

interface AnnouncementFormProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  announcement: Announcement | null;
}

export function AnnouncementForm({
  isOpen,
  setIsOpen,
  announcement,
}: AnnouncementFormProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [aiAction, setAiAction] = useState<
    'draft' | 'title' | 'proofread' | null
  >(null);
  const [aiKeywords, setAiKeywords] = useState('');

  const form = useForm<AnnouncementFormValues>({
    resolver: zodResolver(announcementSchema),
    defaultValues: {
      title: '',
      content: '',
      status: 'Active',
    },
  });

  useEffect(() => {
    if (announcement) {
      form.reset({
        title: announcement.title,
        content: announcement.content,
        status: announcement.status,
      });
    } else {
      form.reset({
        title: '',
        content: '',
        status: 'Active',
      });
    }
  }, [announcement, isOpen, form]);

  const handleAiAction = async (
    action: 'draft' | 'title' | 'proofread'
  ) => {
    setAiAction(action);
    try {
      if (action === 'draft') {
        if (!aiKeywords) {
          toast({
            variant: 'destructive',
            title: 'Kata Kunci Kosong',
            description: 'Silakan masukkan kata kunci untuk membuat draf.',
          });
          return;
        }
        const result = await draftFromKeywords(aiKeywords);
        form.setValue('content', result.text);
      } else if (action === 'title') {
        const content = form.getValues('content');
        if (!content) {
          toast({
            variant: 'destructive',
            title: 'Konten Kosong',
            description: 'Tulis konten terlebih dahulu untuk membuat judul.',
          });
          return;
        }
        const result = await suggestTitle(content);
        form.setValue('title', result.text);
      } else if (action === 'proofread') {
        const content = form.getValues('content');
        if (!content) return;
        const result = await proofread(content);
        form.setValue('content', result.text);
      }
    } catch (error) {
      console.error('AI action failed:', error);
      toast({
        variant: 'destructive',
        title: 'Asisten AI Gagal',
        description: 'Terjadi kesalahan saat berkomunikasi dengan AI.',
      });
    } finally {
      setAiAction(null);
    }
  };

  const onSubmit = async (values: AnnouncementFormValues) => {
    if (!user) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Anda harus login untuk melakukan aksi ini.',
      });
      return;
    }
    const { db } = getFirebase();

    setIsSubmitting(true);
    try {
      const docId = announcement?.id || doc(collection(db, 'announcements')).id;

      const dataToSave = {
        ...values,
        id: docId,
        authorId: user.uid,
        createdAt: announcement?.createdAt || serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      await setDoc(doc(db, 'announcements', docId), dataToSave, {
        merge: true,
      });

      toast({
        title: announcement ? 'Pengumuman Diperbarui' : 'Pengumuman Dibuat',
        description: `Pengumuman "${values.title}" telah berhasil disimpan.`,
      });

      setIsOpen(false);
    } catch (error) {
      console.error('Error saving announcement:', error);
      toast({
        variant: 'destructive',
        title: 'Gagal Menyimpan',
        description: 'Terjadi kesalahan saat menyimpan pengumuman.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {announcement ? 'Edit Pengumuman' : 'Buat Pengumuman Baru'}
          </DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <Alert>
              <Wand2 className="h-4 w-4" />
              <AlertTitle>Asisten Konten AI</AlertTitle>
              <AlertDescription>
                <div className="flex gap-2 items-center mt-2">
                  <Input
                    placeholder="Kata kunci: libur semester, 20-30 Juni"
                    value={aiKeywords}
                    onChange={(e) => setAiKeywords(e.target.value)}
                    className="flex-grow"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleAiAction('draft')}
                    disabled={aiAction === 'draft'}
                  >
                    {aiAction === 'draft' ? (
                      <Loader2 className="animate-spin" />
                    ) : (
                      'Buat Draf'
                    )}
                  </Button>
                </div>
              </AlertDescription>
            </Alert>

            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Judul Pengumuman</FormLabel>
                  <div className="flex items-center gap-2">
                    <FormControl>
                      <Input
                        placeholder="Contoh: Jadwal Libur Semester Genap"
                        {...field}
                      />
                    </FormControl>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => handleAiAction('title')}
                      disabled={aiAction === 'title'}
                      title="Sarankan Judul dengan AI"
                    >
                      {aiAction === 'title' ? (
                        <Loader2 className="animate-spin" />
                      ) : (
                        <Clapperboard />
                      )}
                    </Button>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="content"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Konten Pengumuman</FormLabel>
                   <div className="relative">
                    <FormControl>
                        <Textarea
                        placeholder="Tulis konten pengumuman di sini..."
                        className="min-h-[200px] pr-12"
                        {...field}
                        />
                    </FormControl>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => handleAiAction('proofread')}
                      disabled={aiAction === 'proofread'}
                      title="Perbaiki Tulisan dengan AI"
                      className="absolute bottom-2 right-2"
                    >
                      {aiAction === 'proofread' ? (
                        <Loader2 className="animate-spin" />
                      ) : (
                        <SpellCheck />
                      )}
                    </Button>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Status</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Pilih status" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="Active">Aktif</SelectItem>
                      <SelectItem value="Archived">Diarsipkan</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="secondary">
                  Batal
                </Button>
              </DialogClose>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Menyimpan...' : 'Simpan'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
