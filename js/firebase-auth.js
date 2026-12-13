import { app } from "./firebase-config.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithEmailAndPassword, signOut, onAuthStateChanged, sendEmailVerification, sendPasswordResetEmail, reload, getIdToken } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js";
const auth = getAuth(app);
export const connectGoogle = () => signInWithPopup(auth,new GoogleAuthProvider());
export const connectEmail = (email,password) => signInWithEmailAndPassword(auth,email,password);
export const disconnect = () => signOut(auth);
export const observeIdentity = callback => onAuthStateChanged(auth,callback);

export const verifyEmail = () => sendEmailVerification(auth.currentUser);
export async function refreshIdentity(){const user=auth.currentUser;if(!user)return null;await reload(user);await getIdToken(user,true);return user;}

export const resetPassword = email => sendPasswordResetEmail(auth,email);
