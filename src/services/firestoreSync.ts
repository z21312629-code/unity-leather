import type { User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import type { OrderRecord, SavedAddress } from '../types';
import {
  firebaseAuth,
  firestoreDb,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';

export interface FirestoreUserPrivateData {
  uid: string;
  email: string;
  phone?: string;
  district: string;
  savedAddresses?: SavedAddress[];
  wishlistIds?: string[];
}

function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
}

export async function ensureAndLoadUserFirestoreProfile(
  user: User,
  fallbackDistrict = 'Barishal'
): Promise<FirestoreUserPrivateData | null> {
  if (!user.emailVerified) return null;
  const uid = sanitizeId(user.uid);
  const publicRef = doc(firestoreDb, 'users', uid);
  const privateRef = doc(firestoreDb, 'users', uid, 'private', 'info');

  try {
    const [pubSnap, privSnap] = await Promise.all([getDoc(publicRef), getDoc(privateRef)]);

    if (privSnap.exists() && pubSnap.exists()) {
      return privSnap.data() as FirestoreUserPrivateData;
    }

    const batch = writeBatch(firestoreDb);
    const displayName = (user.displayName || user.email || 'Unity Customer').slice(0, 120);
    const email = (user.email || 'customer@unityleather.local').slice(0, 200);

    if (!pubSnap.exists()) {
      batch.set(publicRef, {
        uid,
        displayName,
        role: 'customer',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    if (!privSnap.exists()) {
      batch.set(privateRef, {
        uid,
        email,
        phone: '',
        district: fallbackDistrict.slice(0, 80),
        savedAddresses: [],
        wishlistIds: [],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
    return {
      uid,
      email,
      phone: '',
      district: fallbackDistrict,
      savedAddresses: [],
      wishlistIds: [],
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${uid}/private/info`);
  }
}

export async function updateUserPrivateFirestore(
  uid: string,
  updates: {
    email: string;
    phone?: string;
    district: string;
    savedAddresses?: SavedAddress[];
    wishlistIds?: string[];
  }
): Promise<void> {
  const user = firebaseAuth.currentUser;
  if (!user || !user.emailVerified) return;
  const safeUid = sanitizeId(uid);
  const privatePath = `users/${safeUid}/private/info`;
  const privateRef = doc(firestoreDb, 'users', safeUid, 'private', 'info');

  try {
    const snap = await getDoc(privateRef);
    const payload = {
      email: (updates.email || user.email || 'customer@unityleather.local').slice(0, 200),
      phone: (updates.phone || '').slice(0, 30),
      district: (updates.district || 'Barishal').slice(0, 80),
      savedAddresses: Array.isArray(updates.savedAddresses) ? updates.savedAddresses.slice(0, 10) : [],
      wishlistIds: Array.isArray(updates.wishlistIds)
        ? updates.wishlistIds.slice(0, 50).map((id) => sanitizeId(id))
        : [],
      updatedAt: serverTimestamp(),
    };
    if (snap.exists()) {
      await updateDoc(privateRef, payload);
    } else {
      await ensureAndLoadUserFirestoreProfile(user, payload.district);
      await updateDoc(privateRef, payload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, privatePath);
  }
}

export async function saveOrderToFirestore(order: OrderRecord): Promise<void> {
  const user = firebaseAuth.currentUser;
  if (!user || !user.emailVerified) return;
  const safeOrderId = sanitizeId(order.id);
  const safeUid = sanitizeId(user.uid);
  const orderPath = `orders/${safeOrderId}`;

  try {
    await setDoc(doc(firestoreDb, 'orders', safeOrderId), {
      id: safeOrderId,
      ownerUid: safeUid,
      customerName: order.customerName.slice(0, 120),
      phone: order.phone.slice(0, 30),
      email: (order.email || '').slice(0, 200),
      district: order.district.slice(0, 80),
      area: order.area.slice(0, 120),
      address: order.address.slice(0, 400),
      notes: (order.notes || '').slice(0, 500),
      deliveryOption: order.deliveryOption.slice(0, 100),
      deliveryFeeBdt: Math.max(0, Number(order.deliveryFeeBdt) || 0),
      paymentMethod: order.paymentMethod.slice(0, 60),
      couponCode: (order.couponCode || '').slice(0, 40),
      discountBdt: Math.max(0, Number(order.discountBdt) || 0),
      subtotalBdt: Math.max(0, Number(order.subtotalBdt) || 0),
      totalBdt: Math.max(0, Number(order.totalBdt) || 0),
      status: 'Pending Verification',
      items: order.items.slice(0, 20),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, orderPath);
  }
}

export function subscribeUserOrdersFromFirestore(
  uid: string,
  onOrders: (orders: OrderRecord[]) => void
): () => void {
  const safeUid = sanitizeId(uid);
  const ordersQuery = query(
    collection(firestoreDb, 'orders'),
    where('ownerUid', '==', safeUid)
  );

  return onSnapshot(
    ordersQuery,
    (snapshot) => {
      const records: OrderRecord[] = snapshot.docs.map((d) => {
        const raw = d.data() as any;
        return {
          id: String(raw.id || d.id),
          createdAt: raw.createdAt?.toDate
            ? raw.createdAt.toDate().toISOString().slice(0, 16).replace('T', ' ')
            : String(raw.createdAt || ''),
          customerName: String(raw.customerName || ''),
          phone: String(raw.phone || ''),
          email: raw.email ? String(raw.email) : undefined,
          district: String(raw.district || ''),
          area: String(raw.area || ''),
          address: String(raw.address || ''),
          notes: raw.notes ? String(raw.notes) : undefined,
          deliveryOption: raw.deliveryOption,
          deliveryFeeBdt: Number(raw.deliveryFeeBdt || 0),
          paymentMethod: raw.paymentMethod,
          couponCode: raw.couponCode ? String(raw.couponCode) : undefined,
          discountBdt: Number(raw.discountBdt || 0),
          subtotalBdt: Number(raw.subtotalBdt || 0),
          totalBdt: Number(raw.totalBdt || 0),
          status: raw.status || 'Pending Verification',
          items: Array.isArray(raw.items) ? raw.items : [],
        };
      });
      onOrders(records);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'orders');
    }
  );
}
