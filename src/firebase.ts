import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyDLjwqF-xIh_JbXBezLmjaWBbSyX-wnato",
  authDomain: "si-kpi-ypm14.firebaseapp.com",
  projectId: "si-kpi-ypm14",
  storageBucket: "si-kpi-ypm14.firebasestorage.app",
  messagingSenderId: "587038777975",
  appId: "1:587038777975:web:141542c5388fcd498edc72",
  measurementId: "G-7SGH6P45X6"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;
