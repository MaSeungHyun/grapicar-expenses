"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Copy,
  LogOut,
  PanelLeftClose,
  Plus,
  Printer,
} from "lucide-react";
import { toast } from "sonner";
import ThemeToggle from "@/components/theme-toggle";
import type { ReceiptRow } from "../_lib/types";
import RowBlock from "./row-block";
import userStore from "@/store/user";
import billingStore from "@/store/billing";
import { cn } from "@/lib/utils";

type Props = {
  isOpen: boolean;
  onToggle: () => void;
  title: string;
  rows: ReceiptRow[];
  fileRefs: React.MutableRefObject<Record<number, HTMLInputElement | null>>;
  onTitleChange: (v: string) => void;
  onAddRow: () => void;
  onAddItem: (rowId: number) => void;
  onRemoveRow: (rowId: number) => void;
  onUpdateItem: (
    rowId: number,
    itemId: number,
    patch: { label?: string; image?: string | null },
  ) => void;
  onRemoveItem: (rowId: number, itemId: number) => void;
  onImage: (rowId: number, itemId: number, file: File) => void;
  onPrint: () => void;
};

/** 라벨은 위, 입력칸(+ 복사 버튼)은 아래: 라벨이 줄바꿈되지 않도록 세로로 배치 */
function CompactField({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  const copy = () => {
    navigator.clipboard
      .writeText(value)
      .then(() => toast.success("복사되었습니다."))
      .catch(() => toast.error("복사에 실패했습니다."));
  };

  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs font-bold text-muted-foreground">
        {label}
      </span>
      <div className="flex h-9 items-center gap-1 rounded-sm border border-input bg-card pr-1.5 pl-2.5 focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/40">
        <input
          aria-label={label}
          data-native-undo
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          className="min-w-0 flex-1 bg-transparent text-xs text-foreground outline-none"
        />
        <button
          type="button"
          onClick={copy}
          aria-label={`${label} 복사`}
          title="복사"
          className="flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          <Copy className="size-3.5" />
        </button>
      </div>
    </div>
  );
}

/** 처음에는 첫 행만 펼침 */
const defaultOpenIds = (rows: ReceiptRow[]) => (rows[0] ? [rows[0].id] : []);

export default function EditorPanel({
  isOpen,
  onToggle,
  title,
  rows,
  fileRefs,
  onTitleChange,
  onAddRow,
  onAddItem,
  onRemoveRow,
  onUpdateItem,
  onRemoveItem,
  onImage,
  onPrint,
}: Props) {
  const resetName = userStore((state) => state.resetName);
  const router = useRouter();
  const handleLogout = () => {
    resetName();
    document.cookie = "user=; path=/; max-age=0";
    router.push("/");
  };

  const name = userStore((state) => state.name);
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  const defaultSubject = `[경비] ${name}-${year}-${month}-${day}`;
  // 직접 고친 제목은 저장해 두되, 기본 제목(이름/날짜)이 바뀌면 기본 제목으로 되돌림
  const subjectEdit = billingStore((s) => s.subjectEdit);
  const setSubjectEdit = billingStore((s) => s.setSubjectEdit);
  const subject =
    subjectEdit && subjectEdit.base === defaultSubject
      ? subjectEdit.value
      : defaultSubject;

  // 멀티 아코디언: 여러 행을 동시에 펼칠 수 있음. null = 아직 안 건드림(처음엔 첫 행만 펼침)
  const [openIds, setOpenIds] = useState<number[] | null>(null);
  // "+ 행"을 눌러 추가했을 때만 새 행도 펼침 (저장된 데이터 복원으로 행이 늘어난 경우는 제외)
  const [pendingOpen, setPendingOpen] = useState(false);
  const [prevRowCount, setPrevRowCount] = useState(rows.length);
  if (rows.length !== prevRowCount) {
    setPrevRowCount(rows.length);
    if (pendingOpen && rows.length > prevRowCount && rows.length > 0) {
      setPendingOpen(false);
      setOpenIds([
        ...(openIds ?? defaultOpenIds(rows)),
        rows[rows.length - 1].id,
      ]);
    }
  }
  const handleAddRow = () => {
    setPendingOpen(true);
    onAddRow();
  };
  const openSet = new Set(openIds ?? defaultOpenIds(rows));
  const toggleRow = (rowId: number) => {
    const next = new Set(openSet);
    if (next.has(rowId)) next.delete(rowId);
    else next.add(rowId);
    setOpenIds([...next]);
  };

  const itemCount = rows.reduce((n, r) => n + r.items.length, 0);
  const attached = rows.reduce(
    (n, r) => n + r.items.filter((it) => it.image).length,
    0,
  );

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 z-40 flex h-screen flex-col border-r border-border bg-sidebar text-sidebar-foreground shadow-[2px_0_16px_rgba(0,0,0,0.06)] transition-[width] duration-200 ease-out",
        isOpen ? "w-[300px]" : "w-12",
      )}
    >
      {/* 토글 버튼 */}
      <button
        type="button"
        onClick={onToggle}
        className="absolute -right-3 top-6 z-50 flex h-6 w-6 items-center justify-center rounded-full border border-border bg-card shadow-md transition-colors hover:bg-accent"
        aria-label={isOpen ? "패널 접기" : "패널 펼치기"}
      >
        {isOpen ? (
          <ChevronLeft className="h-3.5 w-3.5 text-muted-foreground" />
        ) : (
          <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
        )}
      </button>

      {isOpen ? (
        <div className="flex h-full flex-col gap-2.5 overflow-y-auto p-4">
          {/* 헤더: 뒤로 · 제목 · 화면 모드 */}
          <div className="flex h-8 shrink-0 items-center gap-2">
            <Link
              href="/expenses"
              aria-label="경비 내역으로"
              title="경비 내역으로"
              className="flex size-7 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              <ChevronLeft className="size-[18px]" />
            </Link>
            <h2 className="m-0 flex-1 text-[15px] font-bold text-foreground">
              영수증 PDF
            </h2>
            <ThemeToggle />
          </div>

          <CompactField
            label="상단 문구"
            value={title}
            onChange={onTitleChange}
            placeholder="제목을 입력하세요"
          />
          <CompactField
            label="기안서 제목"
            value={subject}
            onChange={(v) => setSubjectEdit({ value: v, base: defaultSubject })}
          />

          {/* 행 / 항목 */}
          <div className="flex h-[26px] shrink-0 items-center gap-2">
            <span className="text-xs font-bold text-muted-foreground">
              행 / 항목
            </span>
            <span className="inline-flex h-[18px] items-center rounded-full bg-primary/15 px-2 text-[11px] font-bold text-primary">
              {rows.length}행 · {itemCount}항목
            </span>
            <span className="text-[11px] text-muted-foreground">
              첨부 {attached}/{itemCount}
            </span>
            <span className="flex-1" />
            <button
              type="button"
              onClick={handleAddRow}
              className="flex h-6 cursor-pointer items-center gap-0.5 rounded-sm border border-border bg-card px-2 text-[11px] font-bold text-foreground transition-colors hover:border-primary hover:text-primary"
            >
              <Plus className="size-3" strokeWidth={2.6} />행
            </button>
          </div>

          <div className="flex flex-col gap-1.5">
            {rows.map((row, ri) => (
              <RowBlock
                key={row.id}
                row={row}
                rowIndex={ri}
                totalRows={rows.length}
                open={openSet.has(row.id)}
                onToggle={() => toggleRow(row.id)}
                fileRefs={fileRefs}
                onAddItem={onAddItem}
                onRemoveRow={onRemoveRow}
                onUpdateItem={onUpdateItem}
                onRemoveItem={onRemoveItem}
                onImage={onImage}
              />
            ))}
          </div>

          {/* 인쇄 · 로그아웃 */}
          <div className="mt-auto flex shrink-0 gap-2 pt-2">
            <button
              type="button"
              onClick={onPrint}
              className="flex h-10 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-sm border-0 bg-brand text-[13px] font-bold text-brand-foreground transition-opacity hover:opacity-90"
            >
              <Printer className="size-4" />
              PDF로 저장 / 인쇄
            </button>
            <button
              type="button"
              onClick={handleLogout}
              aria-label="로그아웃"
              title="로그아웃"
              className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-sm border border-border bg-card text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              <LogOut className="size-4" />
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-4 pt-8">
          <button
            type="button"
            onClick={onToggle}
            className="flex flex-col items-center gap-1 text-muted-foreground hover:text-foreground"
            title="패널 펼치기"
          >
            <PanelLeftClose className="h-5 w-5" />
            <span className="text-[10px] font-medium">편집</span>
          </button>
        </div>
      )}
    </aside>
  );
}
