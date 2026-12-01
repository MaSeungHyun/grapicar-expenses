import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { withExpiry } from "@/lib/expiring-storage";

/**
 * 영수증 화면 설정 (확대 배율, 패널 열림).
 * 사진이 든 billing 스토어와 분리해, 슬라이더를 움직일 때마다 사진을 다시 저장하지 않도록 함.
 */
interface BillingViewState {
  /** 미리보기 확대 배율 (화면 전용, 인쇄는 항상 100%) */
  zoom: number;
  /** 편집 패널 펼침 여부 */
  panelOpen: boolean;
  setZoom: (zoom: number) => void;
  setPanelOpen: (open: boolean) => void;
}

const billingViewStore = create<BillingViewState>()(
  persist(
    (set) => ({
      zoom: 0.6,
      panelOpen: true,
      setZoom: (zoom) => set({ zoom }),
      setPanelOpen: (panelOpen) => set({ panelOpen }),
    }),
    {
      name: "billing-view",
      storage: createJSONStorage(() => withExpiry(localStorage)),
      skipHydration: true,
    },
  ),
);

export default billingViewStore;
