// Import Firebase SDK modules
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyAjaiWd2qypqWYE3mWoFBS7TIcXOjBHCEo",
    authDomain: "mini-hakathon-c964d.firebaseapp.com",
    projectId: "mini-hakathon-c964d",
    storageBucket: "mini-hakathon-c964d.firebasestorage.app",
    messagingSenderId: "899371025162",
    appId: "1:899371025162:web:c7c39bd0edbe8e739b70f3"
  };

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export Firebase services
export const auth = getAuth(app);  // For Authentication
export const db = getFirestore(app); // For Firestore Database