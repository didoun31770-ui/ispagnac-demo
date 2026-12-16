import { app } from "./firebase-config.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, onAuthStateChanged, sendEmailVerification, sendPasswordResetEmail, EmailAuthProvider, reauthenticateWithCredential, verifyBeforeUpdateEmail, updatePassword, reload, getIdToken } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js";
const auth = getAuth(app);
auth.languageCode = "fr";
export const connectGoogle = () => signInWithPopup(auth,new GoogleAuthProvider());
export const connectEmail = (email,password) => signInWithEmailAndPassword(auth,email,password);
export const registerEmail = (email,password) => createUserWithEmailAndPassword(auth,email,password);
export const disconnect = () => signOut(auth);
export const observeIdentity = callback => onAuthStateChanged(auth,callback);

export const verifyEmail = () => sendEmailVerification(auth.currentUser);
export async function refreshIdentity(){const user=auth.currentUser;if(!user)return null;await reload(user);await getIdToken(user,true);return user;}

export const resetPassword = email => sendPasswordResetEmail(auth,email);

async function reauthenticatePassword(password){const user=auth.currentUser;if(!user?.email||!user.providerData.some(p=>p.providerId==="password"))throw new Error("Compte e-mail requis");await reauthenticateWithCredential(user,EmailAuthProvider.credential(user.email,password));if(auth.currentUser?.uid!==user.uid)throw new Error("Session modifiée");return user;}
export async function changeEmail(email,password){const user=await reauthenticatePassword(password);await verifyBeforeUpdateEmail(user,email);}
export async function changePassword(current,next){const user=await reauthenticatePassword(current);await updatePassword(user,next);}
