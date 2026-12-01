"use client";

import userStore from "@/store/user";
import expenseStore from "@/store/expense";
import billingStore from "@/store/billing";
import billingViewStore from "@/store/billing-view";
import { initBillingImages } from "@/store/billing-images";
import { useEffect } from "react";

function getUserFromCookie(): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(/\buser=([^;]*)/);

  return match ? decodeURIComponent(match[1].trim()) : null;
}

/**
 * persist 스토어를 클라이언트에서 복원하고, 쿠키의 user 값을 스토어에 동기화합니다.
 */
export default function StoreInitializer() {
  useEffect(() => {
    void (async () => {
      await Promise.all([
        userStore.persist.rehydrate(),
        expenseStore.persist.rehydrate(),
        billingStore.persist.rehydrate(),
        billingViewStore.persist.rehydrate(),
      ]);
      void initBillingImages();
      const cookieUser = getUserFromCookie();
      if (cookieUser) {
        userStore.getState().setName(cookieUser);
      }
    })();
  }, []);

  return null;
}
