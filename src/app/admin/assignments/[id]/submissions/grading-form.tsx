
"use client";

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { AssignmentSubmission } from '@/types';
import { getFirebase } from '@/firebase';
import { doc, updateDoc } from 'firebase/firestore';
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
import { Textarea } from '@/components/ui/textarea';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';

const gradingSchema = z.object({
  grade: z.coerce.number().min(0, 'Nilai minimal 0').max(100, 'Nilai maksimal 100'),
  feedback: z.string().optional(),
});

type GradingFormValues = z.infer<typeof gradingSchema>;

interface GradingFormProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  submission: AssignmentSubmission;
  onGradeUpdate: (updatedSubmission: AssignmentSubmission) => void;
}

export function GradingForm({ isOpen, setIsOpen, submission, onGradeUpdate }: GradingFormProps) {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<GradingFormValues>({
    resolver: zodResolver(gradingSchema),
    defaultValues: {
      grade: 0,
      feedback: '',
    },
  });

  useEffect(() => {
    if (submission) {
      form.reset({
        grade: submission.grade ?? 0,
        feedback: submission.feedback ?? '',
      });
    }
  }, [submission, isOpen, form]);

  const onSubmit = async (values: GradingFormValues) => {
    if (!submission) return;
    
    setIsSubmitting(true);
    const { db } = getFirebase();
    try {
      const submissionRef = doc(db, `assignments/${submission.assignmentId}/submissions`, submission.id);

      const dataToUpdate = {
        grade: values.grade,
        feedback: values.feedback || null,
      };

      await updateDoc(submissionRef, dataToUpdate);

      onGradeUpdate({ ...submission, ...dataToUpdate });

      toast({
        title: 'Penilaian Berhasil Disimpan',
        description: `Nilai untuk siswa telah diperbarui.`,
      });

      setIsOpen(false);
    } catch (error) {
      console.error('Error saving grade:', error);
      toast({
        variant: 'destructive',
        title: 'Gagal Menyimpan',
        description: 'Terjadi kesalahan saat menyimpan penilaian.',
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
            Beri Nilai dan Umpan Balik
          </DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
             <FormField
                control={form.control}
                name="grade"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Nilai (0-100)</FormLabel>
                    <FormControl>
                        <Input type="number" placeholder="85" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
            />
            
            <FormField
              control={form.control}
              name="feedback"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Umpan Balik / Komentar (Opsional)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Kerja bagus! Perhatikan lagi bagian..."
                      className="min-h-[100px]"
                      {...field}
                    />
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
                {isSubmitting ? 'Menyimpan...' : 'Simpan Penilaian'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
