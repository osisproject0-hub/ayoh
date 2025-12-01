import { initializeApp, getApps, getApp, FirebaseApp } from "firebase/app";
import { getAuth, Auth } from "firebase/auth";
import { getFirestore, Firestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  "projectId": "studio-8002299688-d7bfa",
  "appId": "1:931387425712:web:6092f0fbc1d0d0ca7e4c75",
  "apiKey": "AIzaSyAczm4vXuIeU4UlmjV0_qQ8yvYHPUPsuts",
  "authDomain": "studio-8002299688-d7bfa.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "931387425712"
};

// Initialize Firebase
const app: FirebaseApp = getApps().length ? getApp() : initializeApp(firebaseConfig);

const auth: Auth = getAuth(app);
const db: Firestore = getFirestore(app);
const storage = getStorage(app);

export { app, auth, db, storage };
