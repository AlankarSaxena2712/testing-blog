import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

// Your Firebase configuration
// Replace these values with your actual Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyBJpt0I1GRnHjNPlEp-5w1S0wRSRdoQ_vM",
  authDomain: "fir-test-a414a.firebaseapp.com",
  projectId: "fir-test-a414a",
  storageBucket: "fir-test-a414a.firebasestorage.app",
  messagingSenderId: "969527268579",
  appId: "1:969527268579:web:c0c8a879e4c63971b5a1d6",
  measurementId: "G-LGXJR2MDMK"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication and get a reference to the service
export const auth = getAuth(app);

// Initialize Cloud Firestore and get a reference to the service
export const db = getFirestore(app);

// Initialize Cloud Storage and get a reference to the service
export const storage = getStorage(app);

export default app;
