
"use client";

import { useState } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { AnimatePresence, motion } from 'framer-motion';

import { Header } from '@/app/header';
import { Footer } from '@/components/footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Check, Send, Clipboard, Upload, FileText, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { getFirebase } from '@/firebase';
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { useRouter } from 'next/navigation';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ACCEPTED_FILE_TYPES = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];

const fileSchema = z.any()
  .refine((file) => file?.size <= MAX_FILE_SIZE, `Ukuran file maksimal 5MB.`)
  .refine(
    (file) => ACCEPTED_FILE_TYPES.includes(file?.type),
    "Format file tidak valid. Hanya .jpg, .jpeg, .png dan .pdf yang diterima."
  );

const stepSchemas = [
  z.object({
    fullName: z.string().min(3, 'Nama lengkap harus diisi'),
    gender: z.enum(['Laki-laki', 'Perempuan'], { required_error: 'Jenis kelamin harus dipilih' }),
    birthPlace: z.string().min(1, 'Tempat lahir harus diisi'),
    birthDate: z.string().min(1, 'Tanggal lahir harus diisi'),
    address: z.string().min(10, 'Alamat lengkap harus diisi'),
  }),
  z.object({
    previousSchool: z.string().min(1, 'Asal sekolah harus diisi'),
    graduationYear: z.string().regex(/^\d{4}$/, 'Tahun kelulusan tidak valid'),
  }),
  z.object({
    parentName: z.string().min(3, 'Nama orang tua harus diisi'),
    parentJob: z.string().min(1, 'Pekerjaan orang tua harus diisi'),
    contact: z.string().min(10, 'Nomor telepon/WA harus diisi'),
  }),
  z.object({
    majorChoice1: z.string().min(1, 'Pilihan jurusan 1 harus dipilih'),
    majorChoice2: z.string().min(1, 'Pilihan jurusan 2 harus dipilih'),
  }),
  z.object({
    docIjazah: fileSchema.optional(),
    docKK: fileSchema,
    docAkta: fileSchema,
  }),
];

// Combine all schemas for the full form
const fullFormSchema = z.object({
  fullName: z.string().min(3, 'Nama lengkap harus diisi'),
  gender: z.enum(['Laki-laki', 'Perempuan']),
  birthPlace: z.string().min(1, 'Tempat lahir harus diisi'),
  birthDate: z.string().min(1, 'Tanggal lahir harus diisi'),
  address: z.string().min(10, 'Alamat lengkap harus diisi'),
  previousSchool: z.string().min(1, 'Asal sekolah harus diisi'),
  graduationYear: z.string().regex(/^\d{4}$/, 'Tahun kelulusan tidak valid'),
  parentName: z.string().min(3, 'Nama orang tua harus diisi'),
  parentJob: z.string().min(1, 'Pekerjaan orang tua harus diisi'),
  contact: z.string().min(10, 'Nomor telepon/WA harus diisi'),
  majorChoice1: z.string().min(1, 'Pilihan jurusan 1 harus dipilih'),
  majorChoice2: z.string().min(1, 'Pilihan jurusan 2 harus dipilih'),
  docIjazah: fileSchema.optional(),
  docKK: fileSchema,
  docAkta: fileSchema,
});

type FormData = z.infer<typeof fullFormSchema>;

const majors = [
  "Teknik Komputer dan Jaringan (TKJ)",
  "Teknik Kendaraan Ringan Otomotif (TKRO)",
  "Akuntansi dan Keuangan Lembaga (AKL)",
];

const steps = [
  { id: '01', name: 'Data Diri', fields: ['fullName', 'gender', 'birthPlace', 'birthDate', 'address'] },
  { id: '02', name: 'Asal Sekolah', fields: ['previousSchool', 'graduationYear'] },
  { id: '03', name: 'Data Orang Tua', fields: ['parentName', 'parentJob', 'contact'] },
  { id: '04', name: 'Pilihan Jurusan', fields: ['majorChoice1', 'majorChoice2'] },
  { id: '05', name: 'Unggah Dokumen', fields: ['docIjazah', 'docKK', 'docAkta'] },
];

export default function PPDBPage() {
  const [currentStep, setCurrentStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const { toast } = useToast();
  const router = useRouter();

  const methods = useForm<FormData>({
    resolver: zodResolver(fullFormSchema),
    shouldUnregister: false,
    mode: "onChange",
    defaultValues: {
        fullName: '',
        gender: 'Laki-laki',
        birthPlace: '',
        birthDate: '',
        address: '',
        previousSchool: '',
        graduationYear: '',
        parentName: '',
        parentJob: '',
        contact: '',
        majorChoice1: '',
        majorChoice2: '',
        docIjazah: undefined,
        docKK: undefined,
        docAkta: undefined,
    }
  });

  const { handleSubmit, trigger, control } = methods;

  const processForm = async (data: FormData) => {
    setIsSubmitting(true);
    const { db, storage } = getFirebase();
    try {
        const docRef = await addDoc(collection(db, 'registrations'), {
            fullName: data.fullName,
            previousSchool: data.previousSchool,
            parentName: data.parentName,
            contact: data.contact,
            registrationDate: serverTimestamp(),
            status: 'Menunggu Verifikasi',
            formPayload: {
              fullName: data.fullName,
              gender: data.gender,
              birthPlace: data.birthPlace,
              birthDate: data.birthDate,
              address: data.address,
              previousSchool: data.previousSchool,
              graduationYear: data.graduationYear,
              parentName: data.parentName,
              parentJob: data.parentJob,
              contact: data.contact,
              majorChoice1: data.majorChoice1,
              majorChoice2: data.majorChoice2,
            },
            uploadedFiles: {},
        });

        const registrationId = docRef.id;

        const uploadFile = async (file: File, fileType: string) => {
          if(!file) return null;
          const storageRef = ref(storage, `ppdb-documents/${registrationId}/${fileType}-${file.name}`);
          const snapshot = await uploadBytes(storageRef, file);
          return getDownloadURL(snapshot.ref);
        }

        const [ijazahUrl, kkUrl, aktaUrl] = await Promise.all([
          uploadFile(data.docIjazah, 'ijazah'),
          uploadFile(data.docKK, 'kk'),
          uploadFile(data.docAkta, 'akta'),
        ]);

        await addDoc(collection(db, 'registrations', registrationId, 'uploadedFiles'), {
          ijazahUrl, kkUrl, aktaUrl
        });

        setSubmittedId(registrationId);

    } catch (error) {
        console.error("Error submitting registration:", error);
        toast({
            variant: "destructive",
            title: "Gagal Mengirim Pendaftaran",
            description: "Terjadi kesalahan saat mengunggah data atau file. Silakan coba lagi.",
        });
    } finally {
        setIsSubmitting(false);
    }
  };

  const nextStep = async () => {
    const fields = steps[currentStep].fields;
    const output = await trigger(fields as (keyof FormData)[], { shouldFocus: true });
    if (!output) return;

    if (currentStep < steps.length - 1) {
      setCurrentStep(step => step + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(step => step - 1);
    }
  };

  const copyToClipboard = () => {
    if (!submittedId) return;
    navigator.clipboard.writeText(submittedId);
    toast({
      title: "ID Pendaftaran Disalin",
      description: "ID telah disalin ke clipboard.",
    });
  }

  if (submittedId) {
    return (
        <div className="flex flex-col min-h-screen bg-background">
            <Header />
            <main className="flex-1 py-20">
                <div className="container max-w-2xl mx-auto text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                    >
                        <Card>
                            <CardHeader>
                                <div className="mx-auto bg-green-100 rounded-full p-4 w-fit">
                                    <Check className="h-10 w-10 text-green-600"/>
                                </div>
                                <CardTitle className="mt-4 text-2xl">Pendaftaran Berhasil Terkirim!</CardTitle>
                                <CardDescription>
                                    Terima kasih telah mendaftar. Simpan ID pendaftaran Anda untuk memeriksa status.
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <Label htmlFor="registrationId">ID Pendaftaran Anda</Label>
                                <div className="flex items-center gap-2 mt-2">
                                    <Input id="registrationId" readOnly value={submittedId} className="font-mono text-center" />
                                    <Button variant="outline" size="icon" onClick={copyToClipboard}>
                                        <Clipboard className="h-4 w-4"/>
                                    </Button>
                                </div>
                                <p className="text-muted-foreground text-xs mt-2">
                                    Gunakan ID ini untuk melihat status pendaftaran Anda pada halaman status.
                                </p>
                                <div className="mt-6 flex flex-col sm:flex-row gap-4 justify-center">
                                    <Button asChild>
                                        <Link href={`/ppdb/status/${submittedId}`}>Lihat Status Pendaftaran</Link>
                                    </Button>
                                    <Button asChild variant="secondary">
                                      <Link href="/">Kembali ke Homepage</Link>
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>
                </div>
            </main>
            <Footer />
        </div>
    )
  }

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      <main className="flex-1 py-12 md:py-20">
        <div className="container max-w-4xl mx-auto">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="font-headline text-2xl md:text-3xl text-primary">Formulir PPDB Online</CardTitle>
              <CardDescription>SMK LPPMRI 2 Kedungreja Tahun Ajaran 2024/2025</CardDescription>
              <Progress value={(currentStep + 1) / steps.length * 100} className="mt-4" />
            </CardHeader>
            <CardContent>
              <FormProvider {...methods}>
                <form onSubmit={handleSubmit(processForm)} className="space-y-8">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentStep}
                      initial={{ opacity: 0, x: -50 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 50 }}
                      transition={{ duration: 0.3 }}
                    >
                      {currentStep === 0 && (
                        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <FormField name="fullName" render={({ field }) => (
                            <FormItem className="md:col-span-2">
                              <FormLabel>Nama Lengkap</FormLabel>
                              <FormControl><Input {...field} placeholder="Masukkan nama lengkap Anda" /></FormControl><FormMessage />
                            </FormItem>
                          )} />
                          <FormField name="gender" render={({ field }) => (
                            <FormItem>
                              <FormLabel>Jenis Kelamin</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl><SelectTrigger><SelectValue placeholder="Pilih jenis kelamin"/></SelectTrigger></FormControl>
                                <SelectContent><SelectItem value="Laki-laki">Laki-laki</SelectItem><SelectItem value="Perempuan">Perempuan</SelectItem></SelectContent>
                              </Select><FormMessage />
                            </FormItem>
                          )} />
                           <FormField name="birthPlace" render={({ field }) => (
                            <FormItem><FormLabel>Tempat Lahir</FormLabel><FormControl><Input {...field} placeholder="Contoh: Cilacap" /></FormControl><FormMessage /></FormItem>
                          )} />
                          <FormField name="birthDate" render={({ field }) => (
                            <FormItem><FormLabel>Tgl. Lahir</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem>
                          )} />
                           <FormField name="address" render={({ field }) => (
                            <FormItem className="md:col-span-2">
                              <FormLabel>Alamat Lengkap</FormLabel>
                              <FormControl><Textarea {...field} placeholder="Masukkan alamat lengkap (jalan, desa, RT/RW, kecamatan)" /></FormControl><FormMessage />
                            </FormItem>
                          )} />
                        </section>
                      )}
                      {currentStep === 1 && (
                         <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <FormField name="previousSchool" render={({ field }) => (
                                <FormItem className="md:col-span-2"><FormLabel>Asal Sekolah (SMP/MTs)</FormLabel><FormControl><Input {...field} placeholder="Contoh: SMP Negeri 1 Kedungreja" /></FormControl><FormMessage /></FormItem>
                            )} />
                            <FormField name="graduationYear" render={({ field }) => (
                                <FormItem><FormLabel>Tahun Lulus</FormLabel><FormControl><Input type="number" placeholder="2024" {...field} /></FormControl><FormMessage /></FormItem>
                            )} />
                         </section>
                      )}
                      {currentStep === 2 && (
                         <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <FormField name="parentName" render={({ field }) => (
                                <FormItem><FormLabel>Nama Orang Tua / Wali</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                            )} />
                            <FormField name="parentJob" render={({ field }) => (
                                <FormItem><FormLabel>Pekerjaan Orang Tua</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                            )} />
                             <FormField name="contact" render={({ field }) => (
                                <FormItem className="md:col-span-2"><FormLabel>No. HP / WA (bisa dihubungi)</FormLabel><FormControl><Input type="tel" {...field} placeholder="Contoh: 081234567890" /></FormControl><FormMessage /></FormItem>
                            )} />
                         </section>
                      )}
                      {currentStep === 3 && (
                         <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <FormField name="majorChoice1" render={({ field }) => (
                                <FormItem><FormLabel>Pilihan Jurusan 1</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl><SelectTrigger><SelectValue placeholder="Pilih jurusan pertama" /></SelectTrigger></FormControl>
                                    <SelectContent>{majors.map(m => <SelectItem key={`choice1-${m}`} value={m}>{m}</SelectItem>)}</SelectContent>
                                </Select><FormMessage /></FormItem>
                            )} />
                            <FormField name="majorChoice2" render={({ field }) => (
                                <FormItem><FormLabel>Pilihan Jurusan 2</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl><SelectTrigger><SelectValue placeholder="Pilih jurusan kedua" /></SelectTrigger></FormControl>
                                    <SelectContent>{majors.filter(m => m !== methods.watch('majorChoice1')).map(m => <SelectItem key={`choice2-${m}`} value={m}>{m}</SelectItem>)}</SelectContent>
                                </Select><FormMessage /></FormItem>
                            )} />
                         </section>
                      )}
                      {currentStep === 4 && (
                        <section className="space-y-6">
                            <div>
                                <h3 className="font-medium text-lg">Unggah Dokumen</h3>
                                <p className="text-sm text-muted-foreground">Unggah file dalam format PDF, JPG, atau PNG (maks. 5MB per file).</p>
                            </div>
                            <FormField
                                control={control}
                                name="docKK"
                                render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Kartu Keluarga (KK) <span className="text-destructive">*</span></FormLabel>
                                    <FormControl><Input type="file" onChange={(e) => field.onChange(e.target.files?.[0])} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                                )}
                            />
                            <FormField
                                control={control}
                                name="docAkta"
                                render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Akta Kelahiran <span className="text-destructive">*</span></FormLabel>
                                    <FormControl><Input type="file" onChange={(e) => field.onChange(e.target.files?.[0])} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                                )}
                            />
                             <FormField
                                control={control}
                                name="docIjazah"
                                render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Ijazah/SKL SMP/MTs (jika sudah ada)</FormLabel>
                                    <FormControl><Input type="file" onChange={(e) => field.onChange(e.target.files?.[0])} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                                )}
                            />
                        </section>
                      )}
                    </motion.div>
                  </AnimatePresence>

                  <div className="mt-10 pt-6 border-t flex justify-between">
                    <Button type="button" variant="secondary" onClick={prevStep} disabled={currentStep === 0}>
                      Kembali
                    </Button>
                    {currentStep < steps.length - 1 ? (
                      <Button type="button" onClick={nextStep}>
                        Lanjut
                      </Button>
                    ) : (
                      <Button type="submit" disabled={isSubmitting}>
                        {isSubmitting ? <><Loader2 className="animate-spin mr-2"/> Mengirim...</> : <>Kirim Pendaftaran <Send className="ml-2 h-4 w-4"/></>}
                      </Button>
                    )}
                  </div>
                </form>
              </FormProvider>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}
