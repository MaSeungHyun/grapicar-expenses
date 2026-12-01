import type { StateStorage } from "zustand/middleware";

/** 저장 데이터 유효 기간: 마지막 저장 후 7일 */
export const WORK_TTL_MS = 7 * 24 * 60 * 60 * 1000;

type Envelope = { savedAt: number; value: string };

const isEnvelope = (v: unknown): v is Envelope =>
  typeof v === "object" &&
  v !== null &&
  typeof (v as Envelope).savedAt === "number" &&
  typeof (v as Envelope).value === "string";

const then = <T, R>(
  v: T | PromiseLike<T>,
  fn: (v: T) => R,
): R | PromiseLike<R> =>
  typeof v === "object" && v !== null && "then" in v
    ? (v as PromiseLike<T>).then(fn)
    : fn(v as T);

/**
 * 저장 시각을 함께 기록하고, 읽을 때 ttl 이 지났으면 삭제하고 null 을 돌려주는 storage 래퍼.
 * (동기 storage 와 비동기 storage 모두 지원)
 */
export function withExpiry(
  storage: StateStorage,
  ttl: number = WORK_TTL_MS,
): StateStorage {
  return {
    getItem: (name) =>
      then(storage.getItem(name), (raw) => {
        if (raw == null) return null;
        let parsed: unknown;
        try {
          parsed = JSON.parse(raw);
        } catch {
          return raw;
        }
        // 만료 기록이 없는 이전 버전 데이터는 지금 시점부터 7일로 간주
        if (!isEnvelope(parsed)) {
          void storage.setItem(
            name,
            JSON.stringify({ savedAt: Date.now(), value: raw }),
          );
          return raw;
        }
        if (Date.now() - parsed.savedAt > ttl) {
          void storage.removeItem(name);
          return null;
        }
        return parsed.value;
      }) as ReturnType<StateStorage["getItem"]>, // zustand 버전별 반환 타입 차이 흡수
    setItem: (name, value) =>
      storage.setItem(name, JSON.stringify({ savedAt: Date.now(), value })),
    removeItem: (name) => storage.removeItem(name),
  };
}
