import { useEffect, useState } from "react";

type PersistedStore = {
  persist: {
    hasHydrated: () => boolean;
    onFinishHydration: (fn: () => void) => () => void;
  };
};

/** skipHydration 으로 만든 persist 스토어들이 모두 복원됐는지 반환 (최대 3초 대기) */
export function useHydrated(stores: PersistedStore[]) {
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const check = () => {
      if (stores.every((s) => s.persist.hasHydrated())) setHydrated(true);
    };
    check();
    const unsubs = stores.map((s) => s.persist.onFinishHydration(check));
    // 저장소(IndexedDB 등)가 응답하지 않아도 화면이 영원히 비지 않도록 3초 후 진행
    const timer = setTimeout(() => setHydrated(true), 3000);
    return () => {
      unsubs.forEach((u) => u());
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return hydrated;
}
