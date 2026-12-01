import type { StateStorage } from "zustand/middleware";

const DB_NAME = "grapicar-expenses";
const STORE_NAME = "kv";

// 연결은 한 번만 열어 재사용 (읽기/쓰기마다 다시 열지 않음)
let dbPromise: Promise<IDBDatabase> | null = null;

function openDB(): Promise<IDBDatabase> {
  if (!dbPromise) {
    dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(STORE_NAME);
      req.onsuccess = () => {
        const db = req.result;
        // 다른 탭이 버전을 올리거나 연결이 닫히면 다음에 다시 열도록 초기화
        db.onclose = db.onversionchange = () => {
          dbPromise = null;
        };
        resolve(db);
      };
      req.onerror = () => {
        dbPromise = null;
        reject(req.error);
      };
    });
  }
  return dbPromise;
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

/** 영수증 사진 등 큰 값을 키별로 따로 저장하는 보조 함수 (실패는 무시) */
export async function idbPut(key: string, value: unknown): Promise<boolean> {
  try {
    await run("readwrite", (s) => s.put(value, key));
    return true;
  } catch {
    return false;
  }
}

export async function idbGet<T>(key: string): Promise<T | undefined> {
  try {
    return (await run("readonly", (s) => s.get(key))) as T | undefined;
  } catch {
    return undefined;
  }
}

export async function idbDelete(key: string): Promise<void> {
  try {
    await run("readwrite", (s) => s.delete(key));
  } catch {}
}

export async function idbKeys(prefix: string): Promise<string[]> {
  try {
    const keys = (await run("readonly", (s) => s.getAllKeys())) as IDBValidKey[];
    return keys.filter((k): k is string => typeof k === "string" && k.startsWith(prefix));
  } catch {
    return [];
  }
}
