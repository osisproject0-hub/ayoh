
"use client";

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Achievement } from '@/types';
import { getFirebase } from '@/lib/firebase';
import { doc, setDoc, serverTimestamp, collection, Timestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';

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

const achievementSchema = z.object({
  title: z.string().min(1, 'Judul tidak boleh kosong'),
  winnerName: z.string().min(1, 'Nama pemenang tidak boleh kosong'),
  category: z.string().min(1, 'Kategori tidak boleh kosong'),
  level: z.enum(['School', 'District', 'Province', 'National', 'International']),
  date: z.string().min(1, 'Tanggal harus diisi'),
});

type AchievementFormValues = z.infer<typeof achievementSchema>;

interface AchievementFormProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  achievement: Achievement | null;
}

export function AchievementForm({ isOpen, setIsOpen, achievement }: AchievementFormProps) {
  const { toast } = useToast();
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<AchievementFormValues>({
    resolver: zodResolver(achievementSchema),
    defaultValues: {
      title: '',
      winnerName: '',
      category: '',
      level: 'School',
      date: '',
    },
  });

  useEffect(() => {
    if (achievement) {
      form.reset({
        title: achievement.title,
        winnerName: achievement.winnerName,
        category: achievement.category,
        level: achievement.level,
        date: format(achievement.date.toDate(), "yyyy-MM-dd"),
      });
      setProofFile(null);
    } else {
      form.reset({
        title: '',
        winnerName: '',
        category: '',
        level: 'School',
        date: '',
      });
      setProofFile(null);
    }
  }, [achievement, isOpen, form]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setProofFile(e.target.files[0]);
    }
  };

  const onSubmit = async (values: AchievementFormValues) => {
    const { db, storage } = getFirebase();
    if (!proofFile && !achievement) {
        toast({ variant: 'destructive', title: "File Bukti Belum Dipilih", description: "Anda harus mengunggah file bukti prestasi." });
        return;
    }

    setIsSubmitting(true);
    try {
        const docId = achievement?.id || doc(collection(db, 'achievements')).id;
        let proofUrl = achievement?.proofUrl || '';

        if (proofFile) {
            const fileExtension = proofFile.name.split('.').pop();
            const storageRef = ref(storage, `achievement-proofs/${docId}.${fileExtension}`);
            await uploadBytes(storageRef, proofFile);
            proofUrl = await getDownloadURL(storageRef);
        }

        const dataToSave = {
            ...values,
            id: docId,
            proofUrl,
            date: Timestamp.fromDate(new Date(values.date)),
        };

        await setDoc(doc(db, 'achievements', docId), dataToSave, { merge: true });

        toast({
            title: achievement ? 'Prestasi Diperbarui' : 'Prestasi Ditambahkan',
            description: `Data prestasi "${values.title}" telah berhasil disimpan.`,
        });

        setIsOpen(false);
    } catch (error) {
        console.error("Error saving achievement:", error);
        toast({
            variant: 'destructive',
            title: 'Gagal Menyimpan',
            description: 'Terjadi kesalahan saat menyimpan data prestasi.',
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
            {achievement ? 'Edit Prestasi' : 'Tambah Prestasi Baru'}
          </DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Judul Prestasi</FormLabel>
                  <FormControl>
                    <Input placeholder="Contoh: Juara 1 Lomba Kompetensi Siswa" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                    control={form.control}
                    name="winnerName"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Nama Pemenang/Tim</FormLabel>
                        <FormControl>
                            <Input placeholder="Contoh: John Doe / Tim Robotik" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="category"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Kategori Lomba</FormLabel>
                        <FormControl>
                            <Input placeholder="Contoh: Web Technologies" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <FormField
                    control={form.control}
                    name="level"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Tingkat</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                            <SelectTrigger>
                                <SelectValue placeholder="Pilih tingkat" />
                            </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                <SelectItem value="School">Sekolah</SelectItem>
                                <SelectItem value="District">Kabupaten</SelectItem>
                                <SelectItem value="Province">Provinsi</SelectItem>
                                <SelectItem value="National">Nasional</SelectItem>
                                <SelectItem value="International">Internasional</SelectItem>
                            </SelectContent>
                        </Select>
                        <FormMessage />
                        </FormItem>
                    )}
                />
                 <FormField
                    control={form.control}
                    name="date"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Tanggal</FormLabel>
                        <FormControl>
                            <Input type="date" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                />
            </div>
            
            <div className="space-y-2">
                <Label htmlFor="proof">Foto/Sertifikat Bukti</Label>
                <Input id="proof" type="file" onChange={handleFileChange} accept="image/*" />
                {(achievement?.proofUrl || proofFile) && (
                    <div className="mt-2 text-xs text-muted-foreground">
                        File: {proofFile ? proofFile.name : 'Gambar saat ini akan digunakan.'}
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
                {isSubmitting ? 'Menyimpan...' : 'Simpan'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
