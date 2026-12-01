import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { withExpiry } from "@/lib/expiring-storage";

/** 경비 내역 테이블 한 행 */
export type ExpenseTableRow = {
  /** 행 고유 id (React key, 영수증 항목 연결용) */
  id: string;
  date: string;
  amount: string;
  method: "카드" | "현금";
  note: string;
  people: string;
};

const INITIAL_TABLE_ROW = {
  date: "",
  amount: "",
  method: "카드",
  note: "",
  people: "",
} satisfies Omit<ExpenseTableRow, "id">;

export const newExpenseRow = (): ExpenseTableRow => ({
  ...INITIAL_TABLE_ROW,
  id: crypto.randomUUID(),
});

interface ExpenseState {
  /** 선택된 월 (1–12) */
  month: number;
  /** 경비 내역 테이블 전체 행 (전역 상태로 뒤로가기 시 유지) */
  tableRows: ExpenseTableRow[];
  setMonth: (month: number) => void;
  setTableRows: (
    arg:
      | ExpenseTableRow[]
      | ((prev: ExpenseTableRow[]) => ExpenseTableRow[]),
  ) => void;
}

const expenseStore = create<ExpenseState>()(
  persist(
    (set) => ({
      month: new Date().getMonth() + 1,
      tableRows: [newExpenseRow()],
      setMonth: (month) => set({ month }),
      setTableRows: (arg) =>
        set((state) => ({
          tableRows: typeof arg === "function" ? arg(state.tableRows) : arg,
        })),
    }),
    {
      name: "expenses",
      version: 1,
      // v0(id 없음) 데이터에 행 id 부여
      migrate: (persisted) => {
        const state = persisted as { tableRows?: Partial<ExpenseTableRow>[] };
        return {
          ...state,
          tableRows: (state.tableRows ?? []).map((r) => ({
            ...INITIAL_TABLE_ROW,
            ...r,
            id: r.id ?? crypto.randomUUID(),
          })),
        };
      },
      // 마지막 저장 후 7일이 지나면 자동 만료
      storage: createJSONStorage(() => withExpiry(localStorage)),
      skipHydration: true, // SSR 불일치 방지: StoreInitializer 에서 rehydrate
      partialize: (s) => ({ month: s.month, tableRows: s.tableRows }),
    },
  ),
);

/** 영수증 항목 라벨(적요) 목록 */
export const getNoteLabels = (rows: ExpenseTableRow[]) =>
  rows.map((r) => r.note);

/** 금액 문자열 합계 */
export const getTotalAmount = (rows: ExpenseTableRow[]) =>
  rows.reduce(
    (sum, r) => sum + (parseInt(r.amount.replace(/,/g, ""), 10) || 0),
    0,
  );


export default expenseStore;
