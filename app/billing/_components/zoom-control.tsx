"use client";

import { Minus, Plus } from "lucide-react";

type Props = {
  /** 0.3 – 1 */
  value: number;
  onChange: (value: number) => void;
};

export const MIN = 30;
export const MAX = 100;
const STEP = 5;

/** 화면 오른쪽 아래에 떠 있는 "보기 크기" 조절 막대 (인쇄에는 나오지 않음) */
export default function ZoomControl({ value, onChange }: Props) {
  const pct = Math.round(value * 100);
  const set = (next: number) =>
    onChange(Math.min(MAX, Math.max(MIN, next)) / 100);
  const fill = ((pct - MIN) / (MAX - MIN)) * 100;

  return (
    <div className="fixed right-6 bottom-6 z-30 flex items-center gap-2 rounded-full border border-border bg-card/90 py-2 pr-4 pl-2 shadow-lg backdrop-blur print:hidden">
      <button
        type="button"
        aria-label="축소"
        onClick={() => set(pct - STEP)}
        disabled={pct <= MIN}
        className="flex size-7 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:opacity-40"
      >
        <Minus className="size-4" />
      </button>

      <input
        type="range"
        aria-label="보기 크기"
        min={MIN}
        max={MAX}
        step={STEP}
        value={pct}
        onChange={(e) => set(Number(e.target.value))}
        className="zoom-range w-44"
        style={{ ["--fill" as string]: `${fill}%` }}
      />

      <button
        type="button"
        aria-label="확대"
        onClick={() => set(pct + STEP)}
        disabled={pct >= MAX}
        className="flex size-7 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:opacity-40"
      >
        <Plus className="size-4" />
      </button>

      <button
        type="button"
        title="60%로 되돌리기"
        onClick={() => set(60)}
        className="w-11 rounded-sm px-1 text-right font-mono text-sm font-bold tabular-nums text-primary hover:bg-accent"
      >
        {pct}%
      </button>
    </div>
  );
}
