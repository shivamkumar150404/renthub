import { Injectable } from '@angular/core';

const DB_NAME = 'renthub-media-db';
const STORE_NAME = 'images';
const IDB_PREFIX = 'idb://';

@Injectable({ providedIn: 'root' })
export class StorageService {
  private readonly memoryFallback = new Map<string, string>();
  private readonly objectUrlCache = new Map<string, string>();

  getJson<T>(key: string, fallback: T): T {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  }

  setJson<T>(key: string, value: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota errors cleanly in restricted environments.
    }
  }

  remove(key: string): void {
    try {
      localStorage.removeItem(key);
    } catch {
      // Ignore storage errors.
    }
  }

  isIdbUrl(url: string): boolean {
    return url.startsWith(IDB_PREFIX);
  }

  async saveImage(file: File): Promise<string> {
    const id = crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`;
    const ref = `${IDB_PREFIX}${id}`;

    if (typeof indexedDB === 'undefined') {
      const dataUrl = await this.fileToDataUrl(file);
      this.memoryFallback.set(id, dataUrl);
      return ref;
    }

    try {
      const db = await this.openDb();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).put(file, id);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
      this.objectUrlCache.set(ref, URL.createObjectURL(file));
      return ref;
    } catch {
      const dataUrl = await this.fileToDataUrl(file);
      this.memoryFallback.set(id, dataUrl);
      return ref;
    }
  }

  async resolveImageUrl(src: string): Promise<string> {
    if (!this.isIdbUrl(src)) return src;
    const cached = this.objectUrlCache.get(src);
    if (cached) return cached;

    const id = src.slice(IDB_PREFIX.length);
    const mem = this.memoryFallback.get(id);
    if (mem) return mem;

    if (typeof indexedDB === 'undefined') return '';

    try {
      const db = await this.openDb();
      const blob = await new Promise<Blob | undefined>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const req = tx.objectStore(STORE_NAME).get(id);
        req.onsuccess = () => resolve(req.result as Blob | undefined);
        req.onerror = () => reject(req.error);
      });
      if (!blob) return '';
      const objectUrl = URL.createObjectURL(blob);
      this.objectUrlCache.set(src, objectUrl);
      return objectUrl;
    } catch {
      return '';
    }
  }

  async deleteImage(src: string): Promise<void> {
    if (!this.isIdbUrl(src)) return;
    const id = src.slice(IDB_PREFIX.length);
    const cached = this.objectUrlCache.get(src);
    if (cached) {
      URL.revokeObjectURL(cached);
      this.objectUrlCache.delete(src);
    }
    this.memoryFallback.delete(id);
    if (typeof indexedDB === 'undefined') return;
    try {
      const db = await this.openDb();
      await new Promise<void>((resolve) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).delete(id);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      });
    } catch {
      // Ignore cleanup errors.
    }
  }

  private openDb(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(STORE_NAME)) {
          req.result.createObjectStore(STORE_NAME);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  private fileToDataUrl(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result ?? ''));
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });
  }
}
