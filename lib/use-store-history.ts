import { useEffect } from "react";
import type { StoreApi } from "zustand";

type Options<S, T> = {
  store: Pick<StoreApi<S>, "getState" | "setState" | "subscribe">;
  /** 되돌리기 대상 상태 조각 (참조가 바뀌면 변경으로 간주) */
  select: (state: S) => T;
  /** 조각을 스토어에 되돌려 넣을 때 사용할 patch */
  apply: (value: T) => Partial<S>;
  /** 스토어 복원(hydration) 전에는 기록하지 않음 */
  enabled: boolean;
  /** 최대 단계 수 */
  limit?: number;
  /** 이 시간(ms) 안에 이어진 변경은 한 단계로 묶음 (타이핑 등) */
  groupMs?: number;
};

/** Ctrl/Cmd+Z 되돌리기, Ctrl/Cmd+Shift+Z (또는 Ctrl+Y) 다시 실행. 화면별로 따로 기록합니다. */
export function useStoreHistory<S, T>({
  store,
  select,
  apply,
  enabled,
  limit = 20,
  groupMs = 600,
}: Options<S, T>) {
  useEffect(() => {
    if (!enabled) return;
    const undoStack: T[] = [];
    const redoStack: T[] = [];
    let current = select(store.getState());
    let lastChange = 0;
    let applying = false;

    const unsubscribe = store.subscribe((state) => {
      const next = select(state);
      if (next === current) return;
      if (!applying) {
        const now = Date.now();
        if (now - lastChange > groupMs) {
          undoStack.push(current);
          if (undoStack.length > limit) undoStack.shift();
        }
        lastChange = now;
        redoStack.length = 0;
      }
      current = next;
    });

    const travel = (from: T[], to: T[]) => {
      const target = from.pop();
      if (target === undefined) return;
      to.push(current);
      applying = true;
      store.setState(apply(target));
      applying = false;
      current = target;
      lastChange = 0;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.isComposing || !(e.ctrlKey || e.metaKey) || e.altKey) return;
      const key = e.key.toLowerCase();
      const isUndo = key === "z" && !e.shiftKey;
      const isRedo = (key === "z" && e.shiftKey) || key === "y";
      if (!isUndo && !isRedo) return;
      // 기록 대상이 아닌 입력칸은 브라우저 기본 되돌리기를 사용
      if (e.target instanceof Element && e.target.closest("[data-native-undo]"))
        return;
      e.preventDefault();
      if (isUndo) travel(undoStack, redoStack);
      else travel(redoStack, undoStack);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      unsubscribe();
      window.removeEventListener("keydown", onKeyDown);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled]);
}
