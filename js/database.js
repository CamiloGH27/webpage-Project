
// Import Firebase
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";

// Import Firestore
import { getFirestore } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

import { getAuth } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";



// Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyA5WIEvDtoc3SKVfrITqz2z6gZOV0KIkqc",
    authDomain: "finalproject-63790.firebaseapp.com",
    projectId: "finalproject-63790",
    storageBucket: "finalproject-63790.firebasestorage.app",
    messagingSenderId: "401323836282",
    appId: "1:401323836282:web:c7a6a59c747f3e0a258cc3"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore
export const db = getFirestore(app);
export const auth = getAuth(app);

console.log("Firebase connected successfully!");


