# 🔧 Firebase Configuration & Troubleshooting Guide

## Error: `auth/configuration-not-found`

### ❌ Apa Artinya?
Firebase Authentication belum diaktifkan pada proyek Firebase Anda, atau konfigurasi tidak lengkap.

### ✅ Solusi Cepat (2-3 Menit)

#### 1. Buka Firebase Console
```
https://console.firebase.google.com/project/studio-8002299688-d7bfa
```

#### 2. Aktifkan Authentication
1. Sidebar kiri → **Authentication**
2. Klik **"Get Started"** atau **"Sign-in method"**
3. Cari **"Email/Password"**
4. Klik **Enable**
5. Klik **Save**

#### 3. Refresh Browser & Test
```
- Buka aplikasi: http://localhost:9002
- Coba signup/login
- Seharusnya berhasil
```

---

## 📋 Firebase Setup Checklist

### ✅ Requirements yang Harus Ada

| Item | Status | Cara Check |
|------|--------|-----------|
| Firebase Project | ✅ Sudah ada | Console > Project: studio-8002299688-d7bfa |
| Firestore Database | ✅ Sudah ada | Console > Firestore Database |
| Cloud Storage | ✅ Sudah ada | Console > Storage |
| Authentication Email/Password | ⏳ **PERLU AKTIF** | Console > Authentication > Sign-in method |
| API Key | ✅ Sudah ada | Di src/firebase/config.ts |

---

## 🚀 Step-by-Step Setup

### Step 1: Akses Firebase Console
```
URL: https://console.firebase.google.com
Login dengan akun Google yang memiliki akses
```

### Step 2: Pilih Project
```
Project Name: studio-8002299688-d7bfa
Klik untuk membuka project
```

### Step 3: Navigasi ke Authentication
```
Sidebar Kiri:
  Build
    → Authentication (KLIK INI)
```

### Step 4: Setup Authentication
```
1. Jika belum ada, klik "Get Started"
2. Atau klik "Sign-in method"
3. Tampilan akan menunjukkan berbagai provider
```

### Step 5: Enable Email/Password
```
1. Cari "Email/Password" di list
2. Klik untuk expand
3. Klik tombol "Enable"
4. Toggle ON untuk "Email/Password Authentication"
5. Toggle ON untuk "Email link sign-in" (opsional)
6. Klik "Save"
```

### Step 6: Verifikasi Berhasil
```
Status akan berubah menjadi:
✅ Enabled (dengan centang hijau)
```

### Step 7: Refresh & Test Aplikasi
```
1. Refresh halaman http://localhost:9002
2. Klik "Daftar di sini" atau pergi ke /signup
3. Isi form dan klik "Daftar"
4. Seharusnya berhasil membuat akun
5. Akan redirect ke student dashboard
```

---

## 🔍 Debugging: Verifikasi Konfigurasi

### Check Konfigurasi Firebase di Code
```typescript
// File: src/firebase/config.ts

const firebaseConfig = {
  projectId: "studio-8002299688-d7bfa",          // ✅ BENAR
  appId: "1:931387425712:web:...",               // ✅ BENAR
  apiKey: "AIzaSyAczm4vXuIeU4UlmjV0_...",        // ✅ BENAR
  authDomain: "studio-8002299688-d7bfa.firebaseapp.com", // ✅ BENAR
  messagingSenderId: "931387425712",             // ✅ BENAR
  storageBucket: "studio-8002299688-d7bfa.appspot.com",  // ✅ BENAR
};
```

### Check di Browser DevTools
```javascript
// Open Browser Console (F12)
// Type:
console.log(firebase)

// Should show Firebase initialized
// If error, refresh page
```

---

## 🆘 Troubleshooting: Masalah Umum

### Problem 1: Still Getting auth/configuration-not-found After Enabling

**Solusi:**
1. Refresh halaman browser (Ctrl+F5 atau Cmd+Shift+R)
2. Tunggu 30 detik (propagasi Firebase)
3. Coba lagi
4. Jika masih error, cek apakah Authentication status "Enabled" (hijau)

### Problem 2: Tidak Bisa Menemukan Authentication Menu

**Solusi:**
1. Pastikan sudah login ke Firebase Console
2. Pastikan memilih project yang benar
3. Sidebar > Build > Authentication (bukan Settings)
4. Jika masih tidak ada, refresh console

### Problem 3: Enable Button Tidak Responsive

**Solusi:**
1. Pastikan browser kompatibel (Chrome, Firefox, Safari)
2. Disable extensions yang mungkin interfere (adblocker, etc)
3. Coba di browser lain
4. Clear cache browser (Ctrl+Shift+Del)

### Problem 4: Email Sudah Terdaftar Saat Setup Baru

**Solusi:**
1. Anda sudah pernah signup dengan email ini
2. Gunakan email lain untuk test
3. Atau login dengan email yang sudah terdaftar
4. Jika perlu reset, buka Firebase Console > Authentication > Users > Delete user

### Problem 5: Password Rejected

**Solusi:**
- Password minimum 6 karakter
- Tidak bisa menggunakan password yang umum
- Gunakan kombinasi huruf dan angka

---

## 📱 Available Authentication Methods

Setelah Email/Password aktif, Anda bisa menambahkan:

### Built-in (Tinggal Enable)
- ✅ Email/Password
- ⏳ Email Link (Passwordless)
- ⏳ Phone Number
- ⏳ Google
- ⏳ GitHub
- ⏳ Facebook
- ⏳ Twitter/X
- ⏳ Microsoft
- ⏳ Apple

### Custom (Perlu Development)
- 🔧 Custom Token
- 🔧 Anonymous

---

## 🎯 Konfigurasi Lengkap untuk Semua Services

### Firebase Authentication
- **Status:** ⏳ Perlu diaktifkan
- **Untuk:** Login/Signup
- **Provider:** Email/Password
- **Location:** Console > Authentication > Sign-in method

### Firestore Database
- **Status:** ✅ Aktif
- **Untuk:** Data storage (news, users, assignments, etc)
- **Collections:** 9 collections sudah dikonfigurasi
- **Location:** Console > Firestore Database

### Cloud Storage
- **Status:** ✅ Aktif
- **Untuk:** File uploads (images, documents)
- **Buckets:** Default bucket
- **Location:** Console > Storage

### Realtime Database
- **Status:** Optional
- **Untuk:** Real-time messaging (chat, notifications)
- **Status:** Tidak digunakan saat ini
- **Location:** Console > Realtime Database

---

## 🔐 Security Rules (Setelah Setup)

Setelah authentication aktif, Anda perlu set security rules:

### Firestore Rules (Recommended)
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Authenticated users dapat membaca data mereka
    match /users/{userId} {
      allow read, write: if request.auth.uid == userId;
    }
    
    // Admin dapat membaca/write semua
    match /{document=**} {
      allow read, write: if request.auth.token.role == 'admin';
    }
    
    // Public read untuk news, events, achievements
    match /news/{document=**} {
      allow read: if true;
    }
  }
}
```

### Storage Rules (Recommended)
```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    // Allow uploads ke folder user-specific
    match /ppdb-documents/{registrationId}/{allPaths=**} {
      allow write: if request.auth != null;
      allow read: if request.auth.token.role == 'admin';
    }
    
    // Allow public read untuk news images
    match /news/{allPaths=**} {
      allow read: if true;
    }
  }
}
```

---

## 📞 Support & Documentation

### Firebase Documentation
- Auth: https://firebase.google.com/docs/auth
- Console: https://console.firebase.google.com
- Pricing: https://firebase.google.com/pricing

### Project Info
```
Project ID: studio-8002299688-d7bfa
Auth Domain: studio-8002299688-d7bfa.firebaseapp.com
Storage Bucket: studio-8002299688-d7bfa.appspot.com
Messaging Sender ID: 931387425712
App ID: 1:931387425712:web:6092f0fbc1d0d0ca7e4c75
```

---

## ✨ Expected Behavior After Setup

### ✅ Signup
```
1. User goes to /signup
2. Fills in: Name, Email, Password
3. Clicks "Daftar"
4. Firebase creates user account
5. User document created in Firestore
6. Redirects to /student dashboard
```

### ✅ Login
```
1. User goes to /login
2. Fills in: Email, Password
3. Clicks "Masuk"
4. Firebase authenticates user
5. User role fetched from Firestore
6. Redirects to appropriate dashboard (admin/teacher/student)
```

### ✅ Logout
```
1. User clicks logout button
2. Firebase session cleared
3. Redirects to /login
```

---

## 🎉 Completion Checklist

- [ ] Opened Firebase Console
- [ ] Navigated to Authentication
- [ ] Clicked "Get Started" or "Sign-in method"
- [ ] Found "Email/Password" provider
- [ ] Clicked "Enable"
- [ ] Clicked "Save"
- [ ] Waited for propagation (30 seconds)
- [ ] Refreshed browser
- [ ] Tested signup at /signup
- [ ] Tested login at /login
- [ ] Created first account successfully
- [ ] ✅ All working!

---

**Estimasi Waktu:** 3-5 menit  
**Tingkat Kesulitan:** Mudah (hanya klik beberapa tombol)  
**Dukungan:** Jika ada masalah, screenshot error dan tanyakan

Setelah selesai, sistem authentication akan fully operational! 🚀
