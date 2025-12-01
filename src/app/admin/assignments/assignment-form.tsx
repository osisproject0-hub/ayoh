
"use client";

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Assignment } from '@/types';
import { getFirebase } from '@/lib/firebase';
import { doc, setDoc, serverTimestamp, collection, Timestamp } from 'firebase/firestore';
import { useAuth } from '@/hooks/use-auth';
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
import { Textarea } from '@/components/ui/textarea';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';

const assignmentSchema = z.object({
  title: z.string().min(1, 'Judul tidak boleh kosong'),
  description: z.string().min(1, 'Deskripsi tidak boleh kosong'),
  subject: z.string().min(1, 'Mata pelajaran tidak boleh kosong'),
  dueDate: z.string().min(1, 'Batas waktu harus diisi'),
});

type AssignmentFormValues = z.infer<typeof assignmentSchema>;

interface AssignmentFormProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  assignment: Assignment | null;
}

export function AssignmentForm({ isOpen, setIsOpen, assignment }: AssignmentFormProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<AssignmentFormValues>({
    resolver: zodResolver(assignmentSchema),
    defaultValues: {
      title: '',
      description: '',
      subject: '',
      dueDate: '',
    },
  });

  useEffect(() => {
    if (assignment) {
      form.reset({
        title: assignment.title,
        description: assignment.description,
        subject: assignment.subject,
        dueDate: format(assignment.dueDate.toDate(), "yyyy-MM-dd'T'HH:mm"),
      });
    } else {
      form.reset({
        title: '',
        description: '',
        subject: '',
        dueDate: '',
      });
    }
  }, [assignment, isOpen, form]);

  const onSubmit = async (values: AssignmentFormValues) => {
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
      const docId = assignment?.id || doc(collection(db, 'assignments')).id;

      const dataToSave = {
        ...values,
        id: docId,
        creatorId: user.uid,
        dueDate: Timestamp.fromDate(new Date(values.dueDate)),
        createdAt: assignment?.createdAt || serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      await setDoc(doc(db, 'assignments', docId), dataToSave, { merge: true });

      toast({
        title: assignment ? 'Tugas Diperbarui' : 'Tugas Dibuat',
        description: `Tugas "${values.title}" telah berhasil disimpan.`,
      });

      setIsOpen(false);
    } catch (error) {
      console.error('Error saving assignment:', error);
      toast({
        variant: 'destructive',
        title: 'Gagal Menyimpan',
        description: 'Terjadi kesalahan saat menyimpan tugas.',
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
            {assignment ? 'Edit Tugas' : 'Buat Tugas Baru'}
          </DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Judul Tugas</FormLabel>
                        <FormControl>
                            <Input placeholder="Contoh: Membuat Landing Page" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                />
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
            </div>
            
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Deskripsi / Instruksi Tugas</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Jelaskan detail tugas di sini..."
                      className="min-h-[150px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
                control={form.control}
                name="dueDate"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Batas Waktu Pengumpulan</FormLabel>
                    <FormControl>
                        <Input type="datetime-local" {...field} />
                    </FormControl>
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
                {isSubmitting ? 'Menyimpan...' : 'Simpan Tugas'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
