import { initializeApp } from 'https://www.gstatic.com/firebasejs/9.22.2/firebase-app.js';
import {
  getFirestore, collection, addDoc, getDocs,
  doc, getDoc, query, where, serverTimestamp
} from 'https://www.gstatic.com/firebasejs/9.22.2/firebase-firestore.js';

import { firebaseConfig } from './config.js';

// Init Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

/* -----------------------------------------
   MEMBERS
------------------------------------------- */

export async function createMember(member) {
  member.createdAt = serverTimestamp();
  const ref = await addDoc(collection(db, 'members'), member);
  return ref.id;
}

export async function listMembers() {
  const snap = await getDocs(collection(db, 'members'));
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

/* -----------------------------------------
   BILLS
------------------------------------------- */

export async function createBill(bill) {
  bill.createdAt = serverTimestamp();
  const ref = await addDoc(collection(db, 'bills'), bill);
  return ref.id;
}

export async function listBillsForMember(memberId) {
  const q = query(collection(db, 'bills'), where('memberId', '==', memberId));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

/* ⭐ NEW FUNCTION → FETCH ALL BILLS */
export async function listAllBills() {
  const snap = await getDocs(collection(db, 'bills'));
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

/* -----------------------------------------
   NOTIFICATIONS
------------------------------------------- */

export async function addNotification(notif) {
  notif.createdAt = serverTimestamp();
  await addDoc(collection(db, 'notifications'), notif);
}

/* -----------------------------------------
   LOGS
------------------------------------------- */

export async function logAction(log) {
  log.ts = serverTimestamp();
  await addDoc(collection(db, 'logs'), log);
}
