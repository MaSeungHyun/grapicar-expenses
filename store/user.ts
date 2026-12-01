import { create } from "zustand";
import { persist } from "zustand/middleware";

interface UserState {
  name: string;
  setName: (name: string) => void;
  resetName: () => void;
}

const userStore = create<UserState>()(
  persist(
    (set) => ({
      name: "",
      setName: (name: string) => set({ name }),
      resetName: () => set({ name: "" }),
    }),
    {
      name: "user",
      // localStorage: 탭/브라우저를 닫아도 이름 유지 (로그인 화면 자동 입력)
      skipHydration: true,
    },
  ),
);

export default userStore;
