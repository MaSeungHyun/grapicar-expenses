"use client";

import { useEffect } from "react";
import { toast } from "sonner";

const CHECK_INTERVAL_MS = 30 * 60 * 1000;

/**
 * 새 버전이 배포되면 "새로고침" 안내 토스트를 띄웁니다.
 * - 서비스 워커는 skipWaiting/clientsClaim 이라 새 버전이 바로 활성화되고, 이때 안내를 표시
 * - 오래 켜 둔 앱도 새 버전을 알 수 있도록 화면이 다시 보일 때와 30분마다 업데이트를 확인
 * - 작업 중 갑자기 새로고침되지 않도록, 사용자가 버튼을 눌렀을 때만 새로고침
 */
export default function SwUpdateNotifier() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    const sw = navigator.serviceWorker;
    // 처음 설치되며 제어권을 얻는 경우(기존 제어 서비스 워커 없음)는 업데이트가 아님
    const hadController = Boolean(sw.controller);
    let shown = false;

    const onControllerChange = () => {
      if (!hadController || shown) return;
      shown = true;
      toast.info("새 버전이 있습니다", {
        id: "sw-update",
        description: "새로고침하면 최신 버전으로 바뀝니다.",
        duration: Infinity,
        action: { label: "새로고침", onClick: () => window.location.reload() },
      });
    };

    const checkForUpdate = () => {
      sw.getRegistration()
        .then((reg) => reg?.update())
        .catch(() => {});
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") checkForUpdate();
    };

    sw.addEventListener("controllerchange", onControllerChange);
    document.addEventListener("visibilitychange", onVisible);
    const timer = window.setInterval(checkForUpdate, CHECK_INTERVAL_MS);
    return () => {
      sw.removeEventListener("controllerchange", onControllerChange);
      document.removeEventListener("visibilitychange", onVisible);
      window.clearInterval(timer);
    };
  }, []);

  return null;
}
