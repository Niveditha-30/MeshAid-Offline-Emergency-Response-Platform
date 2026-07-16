// IndexedDB utility for offline local storage

const DB_NAME = 'meshaid-offline-db';
const DB_VERSION = 1;

export interface OfflineSOS {
  id?: string;
  userId: string;
  name: string;
  phone: string;
  type: string;
  gps: { lat: number; lng: number };
  time: string;
  battery: number;
  description: string;
  photo?: string; // base64
  voice?: string; // base64
  synced: boolean;
  severity?: number;
  priority?: string;
}

export interface OfflineResource {
  id?: string;
  userId: string;
  type: string;
  name: string;
  description: string;
  gps: { lat: number; lng: number };
  quantity: string;
  contact: string;
  time: string;
  synced: boolean;
}

export interface OfflineMissing {
  id?: string;
  name: string;
  age: number;
  lastSeen: string;
  description: string;
  contactNumber: string;
  photo?: string; // base64
  status: string;
  time: string;
  synced: boolean;
}

export interface OfflineNote {
  id: string;
  title: string;
  content: string;
  checklist: { text: string; done: boolean }[];
  updatedAt: string;
}

export function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => {
      console.error('IndexedDB opening error');
      reject(request.error);
    };

    request.onsuccess = () => {
      resolve(request.result);
    };

    request.onupgradeneeded = (event: any) => {
      const db = event.target.result;

      // Create Stores
      if (!db.objectStoreNames.contains('sos_reports')) {
        db.createObjectStore('sos_reports', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('medical_profile')) {
        db.createObjectStore('medical_profile', { keyPath: 'userId' });
      }
      if (!db.objectStoreNames.contains('resources')) {
        db.createObjectStore('resources', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('alerts')) {
        db.createObjectStore('alerts', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('missing_persons')) {
        db.createObjectStore('missing_persons', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('notes')) {
        db.createObjectStore('notes', { keyPath: 'id' });
      }
    };
  });
}

// Store operations

export async function saveToStore(storeName: string, data: any): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readwrite');
    const store = transaction.objectStore(storeName);
    const request = store.put(data);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

export async function getFromStore(storeName: string, key: string): Promise<any> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readonly');
    const store = transaction.objectStore(storeName);
    const request = store.get(key);

    request.onsuccess = () => resolve(request.result || null);
    request.onerror = () => reject(request.error);
  });
}

export async function getAllFromStore(storeName: string): Promise<any[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readonly');
    const store = transaction.objectStore(storeName);
    const request = store.getAll();

    request.onsuccess = () => resolve(request.result || []);
    request.onerror = () => reject(request.error);
  });
}

export async function deleteFromStore(storeName: string, key: string): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readwrite');
    const store = transaction.objectStore(storeName);
    const request = store.delete(key);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

export async function clearStore(storeName: string): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readwrite');
    const store = transaction.objectStore(storeName);
    const request = store.clear();

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

// Specific bulk queries for syncing

export async function getUnsyncedItems(storeName: string): Promise<any[]> {
  const all = await getAllFromStore(storeName);
  return all.filter((item) => !item.synced);
}

export async function markAsSynced(storeName: string, id: string): Promise<void> {
  const item = await getFromStore(storeName, id);
  if (item) {
    item.synced = true;
    await saveToStore(storeName, item);
  }
}
