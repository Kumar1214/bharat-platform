// Import the functions you need from the SDKs you need
import { initializeApp, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "REMOVED_API_KEY", // Fixed: Hardcoded for production
  authDomain: "bharat-2f059.firebaseapp.com",
  projectId: "bharat-2f059",
  storageBucket: "bharat-2f059.firebasestorage.app",
  messagingSenderId: "784847571076",
  appId: "1:784847571076:web:742bd5747b3ed6bdc4dad1",
  measurementId: "G-4W9YE36X3H"
};

// Initialize Firebase
// Initialize Firebase
let app;
try {
  app = getApp();
} catch {
  app = initializeApp(firebaseConfig);
}
export const auth = getAuth(app);
export default app;
