
"use client";

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Event } from '@/types';
import { getFirebase } from '@/lib/firebase';
import { doc, setDoc, serverTimestamp, collection, Timestamp } from 'firebase/firestore';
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

const eventSchema = z.object({
  name: z.string().min(1, 'Nama event tidak boleh kosong'),
  description: z.string().optional(),
  location: z.string().min(1, 'Lokasi harus diisi'),
  type: z.enum(['Academic', 'General']),
  startDate: z.string().min(1, 'Tanggal mulai harus diisi'),
  endDate: z.string().optional(),
});

type EventFormValues = z.infer<typeof eventSchema>;

interface EventFormProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  event: Event | null;
}

export function EventForm({ isOpen, setIsOpen, event }: EventFormProps) {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<EventFormValues>({
    resolver: zodResolver(eventSchema),
    defaultValues: {
      name: '',
      description: '',
      location: '',
      type: 'General',
      startDate: '',
      endDate: '',
    },
  });

  useEffect(() => {
    if (event) {
      form.reset({
        name: event.name,
        description: event.description || '',
        location: event.location,
        type: event.type,
        startDate: format(event.startDate.toDate(), "yyyy-MM-dd'T'HH:mm"),
        endDate: event.endDate ? format(event.endDate.toDate(), "yyyy-MM-dd'T'HH:mm") : '',
      });
    } else {
      form.reset({
        name: '',
        description: '',
        location: '',
        type: 'General',
        startDate: '',
        endDate: '',
      });
    }
  }, [event, isOpen, form]);

  const onSubmit = async (values: EventFormValues) => {
    const { db } = getFirebase();
    setIsSubmitting(true);
    try {
      const docId = event?.id || doc(collection(db, 'events')).id;

      const dataToSave: Omit<Event, 'id'> & { id?: string, updatedAt: any } = {
        name: values.name,
        description: values.description || '',
        location: values.location,
        type: values.type,
        startDate: Timestamp.fromDate(new Date(values.startDate)),
        updatedAt: serverTimestamp(),
      };
      
      if (values.endDate) {
        dataToSave.endDate = Timestamp.fromDate(new Date(values.endDate));
      }

      if (event) {
         await setDoc(doc(db, 'events', docId), dataToSave, { merge: true });
      } else {
        dataToSave.id = docId;
        dataToSave.createdAt = serverTimestamp();
        await setDoc(doc(db, 'events', docId), dataToSave);
      }
      

      toast({
        title: event ? 'Event Diperbarui' : 'Event Dibuat',
        description: `Event "${values.name}" telah berhasil disimpan.`,
      });

      setIsOpen(false);
    } catch (error) {
      console.error('Error saving event:', error);
      toast({
        variant: 'destructive',
        title: 'Gagal Menyimpan',
        description: 'Terjadi kesalahan saat menyimpan event.',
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
            {event ? 'Edit Event' : 'Buat Event Baru'}
          </DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Nama Event</FormLabel>
                    <FormControl>
                        <Input placeholder="Contoh: Class Meeting Semester Genap" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
            />
            
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Deskripsi (Opsional)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Jelaskan detail acara di sini..."
                      className="min-h-[100px]"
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
                    name="type"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Jenis Event</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                            <SelectTrigger>
                                <SelectValue placeholder="Pilih jenis" />
                            </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                <SelectItem value="General">General</SelectItem>
                                <SelectItem value="Academic">Academic</SelectItem>
                            </SelectContent>
                        </Select>
                        <FormMessage />
                        </FormItem>
                    )}
                />
                 <FormField
                    control={form.control}
                    name="location"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Lokasi</FormLabel>
                        <FormControl>
                            <Input placeholder="Contoh: Lapangan Sekolah" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                />
            </div>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <FormField
                    control={form.control}
                    name="startDate"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Waktu Mulai</FormLabel>
                        <FormControl>
                            <Input type="datetime-local" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                />
                 <FormField
                    control={form.control}
                    name="endDate"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Waktu Selesai (Opsional)</FormLabel>
                        <FormControl>
                            <Input type="datetime-local" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                />
             </div>

            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="secondary">
                  Batal
                </Button>
              </DialogClose>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Menyimpan...' : 'Simpan Event'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
