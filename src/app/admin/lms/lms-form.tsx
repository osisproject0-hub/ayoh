
"use client";

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { LearningMaterial } from '@/types';
import { getFirebase } from '@/lib/firebase';
import { doc, setDoc, serverTimestamp, collection } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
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
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Upload } from 'lucide-react';

const lmsSchema = z.object({
  title: z.string().min(1, 'Judul materi tidak boleh kosong'),
  subject: z.string().min(1, 'Mata pelajaran tidak boleh kosong'),
  chapter: z.string().min(1, 'Bab tidak boleh kosong'),
});

type LmsFormValues = z.infer<typeof lmsSchema>;

interface LmsFormProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  learningMaterial: LearningMaterial | null;
}

export function LmsForm({ isOpen, setIsOpen, learningMaterial }: LmsFormProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<LmsFormValues>({
    resolver: zodResolver(lmsSchema),
    defaultValues: {
      title: '',
      subject: '',
      chapter: '',
    },
  });

  useEffect(() => {
    if (learningMaterial) {
      form.reset({
        title: learningMaterial.title,
        subject: learningMaterial.subject,
        chapter: learningMaterial.chapter,
      });
      setFile(null);
    } else {
      form.reset({
        title: '',
        subject: '',
        chapter: '',
      });
      setFile(null);
    }
  }, [learningMaterial, isOpen, form]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const onSubmit = async (values: LmsFormValues) => {
    if (!user) {
        toast({ variant: 'destructive', title: "Error", description: "Anda harus login untuk melakukan aksi ini." });
        return;
    }

    if (!file && !learningMaterial) {
        toast({ variant: 'destructive', title: "File Belum Dipilih", description: "Anda harus memilih file materi untuk diunggah." });
        return;
    }

    const { db, storage } = getFirebase();
    setIsSubmitting(true);
    try {
        const docId = learningMaterial?.id || doc(collection(db, 'learningMaterials')).id;
        let fileUrl = learningMaterial?.fileUrl || '';

        if (file) {
            const fileExtension = file.name.split('.').pop();
            const storageRef = ref(storage, `learning-materials/${docId}.${fileExtension}`);
            const snapshot = await uploadBytes(storageRef, file);
            fileUrl = await getDownloadURL(snapshot.ref);
        }

        const dataToSave = {
            ...values,
            id: docId,
            uploaderId: user.uid,
            fileUrl,
            createdAt: learningMaterial?.createdAt || serverTimestamp(),
            updatedAt: serverTimestamp(),
        };

        await setDoc(doc(db, 'learningMaterials', docId), dataToSave, { merge: true });

        toast({
            title: learningMaterial ? 'Materi Diperbarui' : 'Materi Ditambahkan',
            description: `Materi "${values.title}" telah berhasil disimpan.`,
        });

        setIsOpen(false);
    } catch (error) {
        console.error("Error saving learning material:", error);
        toast({
            variant: 'destructive',
            title: 'Gagal Menyimpan',
            description: 'Terjadi kesalahan saat menyimpan materi.',
        });
    } finally {
        setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {learningMaterial ? 'Edit Materi' : 'Tambah Materi Baru'}
          </DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Judul Materi</FormLabel>
                  <FormControl>
                    <Input placeholder="Contoh: Pengenalan HTML & CSS" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
                <FormField
                control={form.control}
                name="subject"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Mata Pelajaran</FormLabel>
                    <FormControl>
                        <Input placeholder="Contoh: Dasar Pemrograman Web" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <FormField
                control={form.control}
                name="chapter"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Bab</FormLabel>
                    <FormControl>
                        <Input placeholder="Contoh: Bab 1" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
            </div>
            
            <div className="space-y-2">
                <Label htmlFor="file">File Materi (PDF, DOCX, PPT, Video)</Label>
                <Input id="file" type="file" onChange={handleFileChange} />
                {(learningMaterial?.fileUrl || file) && (
                    <div className="mt-2 text-xs text-muted-foreground">
                        File: {file ? file.name : 'File saat ini akan digunakan.'}
                    </div>
                )}
            </div>

            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="secondary">
                  Batal
                </Button>
              </DialogClose>
              <Button type="submit" disabled={isSubmitting}>
                <Upload className="mr-2 h-4 w-4" />
                {isSubmitting ? 'Mengunggah...' : 'Unggah & Simpan'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
