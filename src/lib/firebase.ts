import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, initializeFirestore, setLogLevel, memoryLocalCache, disableNetwork } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

// Set silence on verbose internal connection retries during offline/gateway mode
try {
  setLogLevel('silent');
} catch (e) {
  // Ignore
}

// Initialize core Firebase APP & Auth client and login states
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

// Lazy Firestore client getter configured with long-polling fallback for proxied environments
let _firestoreInstance: any = null;
export function getFirestoreClient() {
  if (!_firestoreInstance) {
    try {
      _firestoreInstance = initializeFirestore(app, {
        experimentalForceLongPolling: true,
        localCache: memoryLocalCache(),
      });
      // Disable network auto-reconnects to prevent connection noise when running in offline/proxy mode
      disableNetwork(_firestoreInstance).catch(() => {});
    } catch (e) {
      try {
        _firestoreInstance = getFirestore(app);
        disableNetwork(_firestoreInstance).catch(() => {});
      } catch (err) {
        console.warn('[ClientDB] Firestore initialization skipped:', err);
      }
    }
  }
  return _firestoreInstance;
}

export const firestore = new Proxy({}, {
  get(_target, prop) {
    const client = getFirestoreClient();
    return client ? client[prop] : undefined;
  }
});

// Simulated Firestore Client Gateway
export const db = { type: 'mysql_client_gateway' };
export let isUsingFallback = false;

// Helpers for Client Queries translation
export function collection(dbRef: any, pathName: string) {
  return { type: 'collection', path: pathName };
}

export function doc(dbRef: any, pathName: string, id?: string) {
  return { type: 'doc', path: pathName, id };
}

export function query(colRef: any, ...filters: any[]) {
  return {
    type: 'query',
    path: colRef.path,
    filters: filters.filter(f => f && f.type === 'where'),
    limit: filters.find(f => f && f.type === 'limit')?.count,
    orderBy: filters.find(f => f && f.type === 'orderBy'),
  };
}

export function where(field: string, operator: string, value: any) {
  return { type: 'where', field, operator, value };
};

export function limit(count: number) {
  return { type: 'limit', count };
}

export function orderBy(field: string, direction: 'asc' | 'desc' = 'desc') {
  return { type: 'orderBy', field, direction };
}

// REST proxy calls to server-side MySQL Gateway
async function sendGatewayRequest(payload: any): Promise<any> {
  const res = await fetch('/api/mysql-gateway', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(`MySQL Gateway responded with ${res.status}`);
  }
  return res.json();
}

export async function getDocs(queryOrCol: any): Promise<{ docs: any[]; empty: boolean; forEach: (callback: any) => void }> {
  try {
    const payload = {
      action: 'list',
      path: queryOrCol.path,
      limitCount: queryOrCol.limit,
      orderByField: queryOrCol.orderBy?.field,
      orderDir: queryOrCol.orderBy?.direction,
      where: queryOrCol.filters?.map((f: any) => ({ field: f.field, op: f.operator, value: f.value })),
    };

    const { items } = await sendGatewayRequest(payload);
    const docs = (items || []).map((item: any) => ({
      id: String(item.id),
      data: () => item,
      exists: () => true,
    }));

    return {
      docs,
      empty: docs.length === 0,
      forEach: (callback: any) => docs.forEach(callback),
    };
  } catch (err) {
    console.warn(`[ClientDB] Failed to fetch collection docs from MySQL, returning empty set:`, err);
    isUsingFallback = true;
    try {
      const { collection: fsCollection, getDocs: fsGetDocs } = await import('firebase/firestore');
      const fsDb = getFirestoreClient();
      if (!fsDb) return { docs: [], empty: true, forEach: () => {} };
      const fsCol = fsCollection(fsDb, queryOrCol.path || 'rfqs');
      const snap = await fsGetDocs(fsCol);
      const docs = snap.docs.map((d: any) => ({
        id: d.id,
        data: () => ({ id: d.id, ...d.data() }),
        exists: () => true,
      }));
      return {
        docs,
        empty: docs.length === 0,
        forEach: (callback: any) => docs.forEach(callback),
      };
    } catch (fsErr) {
      console.warn(`[ClientDB] Firestore fallback unavailable:`, fsErr);
      return { docs: [], empty: true, forEach: () => {} };
    }
  }
}

export async function getDoc(docRef: any): Promise<{ id: string; exists: () => boolean; data: () => any }> {
  try {
    const { doc: item } = await sendGatewayRequest({
      action: 'get',
      path: docRef.path,
      id: docRef.id,
    });

    return {
      id: docRef.id,
      exists: () => !!item,
      data: () => item || null,
    };
  } catch (err) {
    console.warn(`[ClientDB] Failed to fetch doc from MySQL:`, err);
    isUsingFallback = true;
    try {
      const { doc: fsDoc, getDoc: fsGetDoc } = await import('firebase/firestore');
      const fsDb = getFirestoreClient();
      if (!fsDb) return { id: docRef.id, exists: () => false, data: () => null };
      const fsDocRef = fsDoc(fsDb, docRef.path, docRef.id);
      const snap = await fsGetDoc(fsDocRef);
      return {
        id: docRef.id,
        exists: () => snap.exists(),
        data: () => snap.exists() ? { id: snap.id, ...snap.data() } : null,
      };
    } catch (fsErr) {
      return {
        id: docRef.id,
        exists: () => false,
        data: () => null,
      };
    }
  }
}

export async function addDoc(collectionRef: any, docData: any): Promise<{ id: string; path: string }> {
  const generatedId = docData.id || `doc_${Math.random().toString(36).substring(2, 11)}`;
  const fullData = { ...docData, id: generatedId };

  await sendGatewayRequest({
    action: 'add',
    path: collectionRef.path,
    id: generatedId,
    data: fullData,
  });

  return { id: generatedId, path: `${collectionRef.path}/${generatedId}` };
}

export async function updateDoc(docRef: any, updateData: any): Promise<void> {
  await sendGatewayRequest({
    action: 'update',
    path: docRef.path,
    id: docRef.id,
    data: updateData,
  });
}

export async function setDoc(docRef: any, data: any, options?: any): Promise<void> {
  await sendGatewayRequest({
    action: 'set',
    path: docRef.path,
    id: docRef.id,
    data,
    options,
  });
}

export async function deleteDoc(docRef: any): Promise<void> {
  await sendGatewayRequest({
    action: 'delete',
    path: docRef.path,
    id: docRef.id,
  });
}

// Client simulator of real-time onSnapshot queries
export function onSnapshot(
  queryRef: any,
  onNext: (snapshot: any) => void,
  onError?: (error: any) => void
): () => void {
  let active = true;

  getDocs(queryRef)
    .then((snap) => {
      if (active) onNext(snap);
    })
    .catch((err) => {
      if (active && onError) onError(err);
    });

  // Short term poll (every 5 seconds) to mimic real-time sync changes gracefully without overloading connection
  const timer = setInterval(() => {
    getDocs(queryRef)
      .then((snap) => {
        if (active) onNext(snap);
      })
      .catch((err) => {
        console.warn('onSnapshot polling err:', err);
      });
  }, 5000);

  return () => {
    active = false;
    clearInterval(timer);
  };
}
