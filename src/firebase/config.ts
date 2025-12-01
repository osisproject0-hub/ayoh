
import { initializeApp, getApps, getApp } from "firebase/app";

const firebaseConfig = {
  "projectId": "studio-8002299688-d7bfa",
  "appId": "1:931387425712:web:6092f0fbc1d0d0ca7e4c75",
  "apiKey": "AIzaSyAczm4vXuIeU4UlmjV0_qQ8yvYHPUPsuts",
  "authDomain": "studio-8002299688-d7bfa.firebaseapp.com",
  "measurementId": "G-5G3W8TE2V8",
  "messagingSenderId": "931387425712",
  "storageBucket": "studio-8002299688-d7bfa.appspot.com"
};


// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

export { app };
