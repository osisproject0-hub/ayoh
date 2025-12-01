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

let app: FirebaseApp;
let auth: Auth;
let db: Firestore;
let storage: any; // Use 'any' for storage to avoid type issues with getStorage() if needed

function initializeFirebase() {
  if (!getApps().length) {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
    storage = getStorage(app);
  } else {
    app = getApp();
    auth = getAuth(app);
    db = getFirestore(app);
    storage = getStorage(app);
  }
}

// Initialize on module load
initializeFirebase();

// Export the initialized services directly
export { app, auth, db, storage };
