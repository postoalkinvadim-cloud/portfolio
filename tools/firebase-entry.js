import { initializeApp } from "firebase/app";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signInWithPopup,
         GoogleAuthProvider, signOut, onAuthStateChanged, updateProfile, sendPasswordResetEmail } from "firebase/auth";
import { getFirestore, doc, getDoc, setDoc, updateDoc, getDocs, collection, query, where } from "firebase/firestore";
window.FB = { initializeApp, getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signInWithPopup,
  GoogleAuthProvider, signOut, onAuthStateChanged, updateProfile, sendPasswordResetEmail,
  getFirestore, doc, getDoc, setDoc, updateDoc, getDocs, collection, query, where };
