import type { StateStorage } from "zustand/middleware";

const DB_NAME = "grapicar-expenses";
const STORE_NAME = "kv";

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE_NAME);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function run<T>(
  mode: IDBTransactionMode,
  fn: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const db = await openDB();
  return new Promise<T>((resolve, reject) => {
    const req = fn(db.transaction(STORE_NAME, mode).objectStore(STORE_NAME));
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

/** 이미지(base64)처럼 큰 데이터를 위한 IndexedDB 기반 zustand persist storage */
export const idbStorage: StateStorage = {
  getItem: async (name) => {
    try {
      return ((await run("readonly", (s) => s.get(name))) as string) ?? null;
    } catch {
      return null;
    }
  },
  setItem: async (name, value) => {
    try {
      await run("readwrite", (s) => s.put(value, name));
    } catch {
      // 저장 실패(용량 초과 등)는 무시: 메모리 상태는 유지됨
    }
  },
  removeItem: async (name) => {
    try {
      await run("readwrite", (s) => s.delete(name));
    } catch {}
  },
};
