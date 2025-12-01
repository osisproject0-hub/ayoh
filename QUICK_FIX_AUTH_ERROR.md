# 🔧 QUICK FIX: Firebase Authentication Error

## ❌ Error Received
```
FirebaseError: Firebase: Error (auth/configuration-not-found)
```

---

## ✅ What Happened
Firebase Authentication provider belum diaktifkan pada proyek Firebase Anda. Konfigurasi di aplikasi sudah benar, tapi backend Firebase belum siap untuk authentication.

---

## 🚀 QUICK FIX (2-3 Menit)

### 1. Buka Firebase Console
```
https://console.firebase.google.com/project/studio-8002299688-d7bfa/authentication
```

### 2. Enable Email/Password
```
1. Klik "Get Started" atau tab "Sign-in method"
2. Cari "Email/Password"
3. Klik untuk expand
4. Toggle ON
5. Klik "Save"
```

### 3. Refresh Aplikasi
```
1. Refresh browser: Ctrl+F5 (Windows) atau Cmd+Shift+R (Mac)
2. Tunggu 30 detik untuk propagasi
3. Test signup/login di /signup atau /login
```

### ✅ Done!
Setelah itu error akan hilang dan signup/login akan berfungsi normal.

---

## 📸 Visual Guide

### Step 1: Firebase Console
```
Buka: https://console.firebase.google.com
Pilih project: studio-8002299688-d7bfa
```

### Step 2: Authentication Menu
```
Sidebar > Build > Authentication
```

### Step 3: Sign-in Method
```
Tab > "Sign-in method"
```

### Step 4: Email/Password
```
Cari provider "Email/Password"
Klik untuk expand
Toggle "Enable"
```

### Step 5: Save
```
Klik tombol "Save" di bawah
```

---

## 🔍 Verify Konfigurasi

Setelah enable, cek:

1. **Console Status:** Harus menunjukkan ✅ **Enabled**
2. **Email Verified:** Bisa disabled jika ingin (untuk testing)
3. **Password Policy:** Default sudah bagus

---

## 💬 Error Messages Now Handled

Setelah fix, error handling sudah include pesan user-friendly:

### Signup Errors
- ✅ Email already in use
- ✅ Invalid email format
- ✅ Weak password
- ✅ **Configuration not found** ← Sekarang handled!

### Login Errors
- ✅ User not found
- ✅ Wrong password
- ✅ Invalid credentials
- ✅ **Configuration not found** ← Sekarang handled!

---

## 📝 What Was Fixed in Code

### File: src/app/signup/page.tsx
Added error case:
```typescript
case 'auth/configuration-not-found':
  setError('Firebase Authentication belum dikonfigurasi. Hubungi administrator sistem.');
  break;
```

### File: src/app/login/page.tsx
Added error case:
```typescript
case 'auth/configuration-not-found':
  setError('Firebase Authentication belum dikonfigurasi. Hubungi administrator sistem.');
  break;
```

---

## 🎯 Checklist

- [ ] Opened Firebase Console
- [ ] Went to Authentication
- [ ] Enabled Email/Password
- [ ] Clicked Save
- [ ] Refreshed browser (Ctrl+F5)
- [ ] Waited 30 seconds
- [ ] Tested signup at /signup
- [ ] ✅ Success!

---

## 📞 Support

Jika masih error:
1. Screenshot error message
2. Check Console > Authentication shows ✅ Enabled
3. Try refresh browser again
4. Try in incognito mode
5. Wait 1-2 minutes dan coba lagi

---

## 🎉 After Fix

### Signup Will Work ✅
```
POST /api/auth/signup
→ Firebase creates user
→ Firestore creates user doc
→ Redirect to /student
```

### Login Will Work ✅
```
POST /api/auth/login
→ Firebase authenticates
→ Load user role from Firestore
→ Redirect to dashboard (admin/teacher/student)
```

### Logout Will Work ✅
```
POST /api/auth/logout
→ Firebase clears session
→ Redirect to /login
```

---

**Estimasi Waktu:** 3 menit  
**Difficulty:** ⭐ Mudah (hanya klik beberapa tombol)  
**Status Setelah Fix:** ✅ Production Ready

Silakan lakukan langkah-langkah di atas dan error akan hilang! 🚀
