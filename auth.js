/* ==========================================================================
   LIVA — Google লগইন ও ব্যাগ সংরক্ষণ (Firebase)

   এই ফাইলে হাত দেওয়ার দরকার নেই।
   সেটিং বসাতে হবে products.js ফাইলের FIREBASE_CONFIG অংশে।
   ========================================================================== */

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getAuth, GoogleAuthProvider, signInWithPopup, onAuthStateChanged, signOut,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  getFirestore, doc, getDoc, setDoc, serverTimestamp,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";


const configured =
  typeof FIREBASE_CONFIG !== "undefined" &&
  FIREBASE_CONFIG.apiKey &&
  !/এখানে/.test(FIREBASE_CONFIG.apiKey);


if (configured) {
  const app  = initializeApp(FIREBASE_CONFIG);
  const auth = getAuth(app);
  const db   = getFirestore(app);
  const provider = new GoogleAuthProvider();

  // ব্যবহারকারীর যতটুকু তথ্য দরকার, শুধু ততটুকুই নেওয়া হয়
  const pack = (u) => u ? {
    uid:   u.uid,
    name:  u.displayName || (u.email || "").split("@")[0] || "বন্ধু",
    email: u.email || "",
  } : null;

  window.LivaAuth = {

    // Google দিয়ে লগইন
    async signIn() {
      const result = await signInWithPopup(auth, provider);
      return pack(result.user);
    },

    // লগআউট
    signOut: () => signOut(auth),

    // সংরক্ষিত ব্যাগ আনা
    async loadCart(uid) {
      const snap = await getDoc(doc(db, "carts", uid));
      return snap.exists() ? snap.data().items : [];
    },

    // ব্যাগ সংরক্ষণ করা (প্রতিজন নিজের ব্যাগই দেখতে পারে)
    saveCart: (uid, items) =>
      setDoc(doc(db, "carts", uid), {
        items: items.map((i) => ({ id: i.id, size: i.size, color: i.color, qty: i.qty })),
        updated: serverTimestamp(),
      }),
  };

  // লগইন/লগআউট হলেই সাইটকে জানানো হয়
  onAuthStateChanged(auth, (u) => {
    window.dispatchEvent(new CustomEvent("liva-auth", { detail: pack(u) }));
  });
}
