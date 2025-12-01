
"use client";

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { NewsArticle } from '@/types';
import { getFirebase } from '@/lib/firebase';
import { doc, setDoc, serverTimestamp, collection } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';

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
import { Label } from '@/components/ui/label';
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

const newsSchema = z.object({
  title: z.string().min(1, 'Judul tidak boleh kosong'),
  content: z.string().min(1, 'Konten tidak boleh kosong'),
  status: z.enum(['Published', 'Draft']),
});

type NewsFormValues = z.infer<typeof newsSchema>;

interface NewsFormProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  newsArticle: NewsArticle | null;
}

export function NewsForm({ isOpen, setIsOpen, newsArticle }: NewsFormProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<NewsFormValues>({
    resolver: zodResolver(newsSchema),
    defaultValues: {
      title: '',
      content: '',
      status: 'Draft',
    },
  });

  useEffect(() => {
    if (newsArticle) {
      form.reset({
        title: newsArticle.title,
        content: newsArticle.content,
        status: newsArticle.status,
      });
      setImageFile(null);
    } else {
      form.reset({
        title: '',
        content: '',
        status: 'Draft',
      });
      setImageFile(null);
    }
  }, [newsArticle, isOpen, form]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setImageFile(e.target.files[0]);
    }
  };

  const onSubmit = async (values: NewsFormValues) => {
    if (!user) {
        toast({ variant: 'destructive', title: "Error", description: "Anda harus login untuk melakukan aksi ini." });
        return;
    }

    if (!imageFile && !newsArticle) {
        toast({ variant: 'destructive', title: "Gambar Belum Dipilih", description: "Anda harus memilih gambar utama untuk berita." });
        return;
    }

    const { db, storage } = getFirebase();
    setIsSubmitting(true);
    try {
        const docId = newsArticle?.id || doc(collection(db, 'news')).id;
        let imageUrl = newsArticle?.imageUrl || '';

        // Upload image if a new one is selected
        if (imageFile) {
            const fileExtension = imageFile.name.split('.').pop();
            const storageRef = ref(storage, `news-images/${docId}.${fileExtension}`);
            const snapshot = await uploadBytes(storageRef, imageFile);
            imageUrl = await getDownloadURL(snapshot.ref);
        }

        const dataToSave = {
            ...values,
            id: docId,
            authorId: user.uid,
            imageUrl,
            createdAt: newsArticle?.createdAt || serverTimestamp(),
            updatedAt: serverTimestamp(),
        };

        await setDoc(doc(db, 'news', docId), dataToSave, { merge: true });

        toast({
            title: newsArticle ? 'Berita Diperbarui' : 'Berita Dibuat',
            description: `Artikel berita "${values.title}" telah berhasil disimpan.`,
        });

        setIsOpen(false);
    } catch (error) {
        console.error("Error saving news:", error);
        toast({
            variant: 'destructive',
            title: 'Gagal Menyimpan',
            description: 'Terjadi kesalahan saat menyimpan berita.',
        });
    } finally {
        setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>
            {newsArticle ? 'Edit Berita' : 'Tambah Berita Baru'}
          </DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Judul Berita</FormLabel>
                  <FormControl>
                    <Input placeholder="Contoh: Juara 1 Lomba Cerdas Cermat" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="content"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Konten Berita</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Tulis konten berita di sini..."
                      className="min-h-[250px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                    control={form.control}
                    name="status"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Status</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                            <SelectTrigger>
                                <SelectValue placeholder="Pilih status publikasi" />
                            </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                            <SelectItem value="Published">Published</SelectItem>
                            <SelectItem value="Draft">Draft</SelectItem>
                            </SelectContent>
                        </Select>
                        <FormMessage />
                        </FormItem>
                    )}
                />

                <div className="space-y-2">
                    <Label htmlFor="image">Gambar Utama</Label>
                    <Input id="image" type="file" onChange={handleImageChange} accept="image/*" />
                    {(newsArticle?.imageUrl || imageFile) && (
                        <div className="mt-2 text-xs text-muted-foreground">
                            File: {imageFile ? imageFile.name : 'Gambar saat ini akan digunakan.'}
                        </div>
                    )}
                </div>
            </div>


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
