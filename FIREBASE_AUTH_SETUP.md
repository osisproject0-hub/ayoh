# Firebase Authentication Setup Guide

## ❌ Error: auth/configuration-not-found

**Penyebab:** Firebase Authentication belum diaktifkan pada proyek Firebase Anda.

---

## ✅ Solusi: Aktifkan Firebase Authentication

### Step 1: Buka Firebase Console
1. Kunjungi: https://console.firebase.google.com
2. Pilih proyek: **studio-8002299688-d7bfa**

### Step 2: Aktifkan Email/Password Authentication
1. Di sidebar kiri, klik **Authentication**
2. Klik tab **Sign-in method**
3. Cari **Email/Password**
4. Klik untuk edit
5. Toggle **Enable** untuk Email/Password
6. Klik **Save**

### Step 3: Enable Email Link Sign-in (Optional)
Jika ingin fitur login dengan email link:
1. Di **Sign-in method**, cari **Email Link (passwordless)**
2. Toggle **Enable**
3. Klik **Save**

### Step 4: Verifikasi Konfigurasi
1. Kembali ke aplikasi
2. Coba login atau signup
3. Seharusnya sudah berfungsi

---

## 🔍 Checklist Konfigurasi Firebase

| Fitur | Status | Lokasi |
|-------|--------|--------|
| Authentication Email/Password | ⏳ Perlu diaktifkan | Console > Authentication > Sign-in method |
| Firestore Database | ✅ Sudah ada | Console > Firestore Database |
| Cloud Storage | ✅ Sudah ada | Console > Storage |
| Realtime Database | Optional | Console > Realtime Database |

---

## 🛠️ Alternative: Setup Environment Variables

Jika Anda ingin setup lebih lengkap, pastikan `.env.local` memiliki:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSyAczm4vXuIeU4UlmjV0_qQ8yvYHPUPsuts
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=studio-8002299688-d7bfa.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=studio-8002299688-d7bfa
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=studio-8002299688-d7bfa.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=931387425712
NEXT_PUBLIC_FIREBASE_APP_ID=1:931387425712:web:6092f0fbc1d0d0ca7e4c75
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=G-5G3W8TE2V8
```

---

## ⚡ Quick Fix Steps

```
1. Buka https://console.firebase.google.com
2. Pilih proyek: studio-8002299688-d7bfa
3. Klik "Authentication" di sidebar
4. Klik "Get Started"
5. Pilih "Email/Password"
6. Klik "Enable"
7. Klik "Save"
8. Refresh aplikasi browser Anda
9. Coba signup/login lagi
```

---

## 🔑 Firebase Auth Methods Tersedia

Setelah aktif, Anda bisa menggunakan:

```typescript
// Email/Password
signInWithEmailAndPassword(auth, email, password)
createUserWithEmailAndPassword(auth, email, password)

// Email Link (Passwordless)
sendSignInLinkToEmail(auth, email, actionCodeSettings)

// Google (jika ingin menambah nanti)
signInWithPopup(auth, googleProvider)

// Custom Claims & Roles
getAuth().currentUser.getIdTokenResult()
```

---

## 📝 Informasi Proyek

- **Project ID:** studio-8002299688-d7bfa
- **Auth Domain:** studio-8002299688-d7bfa.firebaseapp.com
- **API Key:** AIzaSyAczm4vXuIeU4UlmjV0_qQ8yvYHPUPsuts
- **Database:** Firestore ✅
- **Storage:** Cloud Storage ✅
- **Authentication:** ⏳ Perlu diaktifkan

---

## ❓ Frequently Asked Questions

**Q: Berapa lama setelah diaktifkan bisa digunakan?**
A: Instant! Langsung bisa digunakan setelah klik Enable dan Save.

**Q: Apakah ada biaya?**
A: Authentication gratis untuk hingga 50,000 sign-up per bulan, lalu berbayar per sign-up.

**Q: Bagaimana jika lupa password?**
A: Firebase Auth menyediakan built-in password reset flow.

**Q: Bisa pakai multiple providers?**
A: Ya! Anda bisa enable Email/Password, Google, GitHub, dll bersamaan.

---

## 🔗 Tautan Berguna

- Firebase Console: https://console.firebase.google.com
- Dokumentasi Auth: https://firebase.google.com/docs/auth
- Dokumentasi Email/Password: https://firebase.google.com/docs/auth/web/password-auth
- Pricing: https://firebase.google.com/pricing

---

Setelah Anda mengaktifkan Email/Password Authentication di Firebase Console, error ini akan hilang dan signup/login akan berfungsi normal!

**⏰ Waktu Estimasi:** 2-3 menit untuk setup
