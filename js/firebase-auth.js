import { app } from "./firebase-config.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js";
const auth = getAuth(app);
export const connectGoogle = () => signInWithPopup(auth,new GoogleAuthProvider());
export const connectEmail = (email,password) => signInWithEmailAndPassword(auth,email,password);
export const disconnect = () => signOut(auth);
export const observeIdentity = callback => onAuthStateChanged(auth,callback);
