import { useEffect, useSyncExternalStore } from "react";
import { LATEST_VERSION } from "@/lib/patch-notes";

const SEEN_KEY = "patchnotes:seen";
const SEEN_EVENT = "patchnotes:seen-change";

const subscribe = (cb: () => void) => {
  window.addEventListener(SEEN_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(SEEN_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
};

/** 아직 확인하지 않은 최신 패치노트가 있는지. viewing 이 true 면 확인한 것으로 기록 */
export function usePatchUnread(viewing: boolean) {
  const unread = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(SEEN_KEY) !== LATEST_VERSION,
    () => false,
  );

  useEffect(() => {
    if (!viewing) return;
    localStorage.setItem(SEEN_KEY, LATEST_VERSION);
    window.dispatchEvent(new Event(SEEN_EVENT));
  }, [viewing]);

  return unread && !viewing;
}
