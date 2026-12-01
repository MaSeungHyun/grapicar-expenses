"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type { ReceiptRow } from "../_lib/types";
import ReceiptCard from "./receipt-card";

type Props = {
  title: string;
  rows: ReceiptRow[];
  /** 화면 표시 배율 (0.4–1). 인쇄할 때는 항상 100% */
  zoom?: number;
  onPlaceholderClick?: (itemId: number) => void;
  onRemoveImage?: (itemId: number) => void;
  onDropImage?: (itemId: number, file: File) => void;
  /** 한 행 안의 항목들 좌우 폭 비율을 바꿨을 때 */
  onResizeRow?: (rowId: number, widths: number[]) => void;
};

const GRID_GAP_PX = 16; // gap-4
const MIN_WIDTH_FR = 0.3;

function getImageFileFromClipboard(clipboardData: DataTransfer | null) {
  if (!clipboardData) return null;
  const items = Array.from(clipboardData.items);
  const imageItem = items.find((item) => item.type.startsWith("image/"));
  return imageItem?.getAsFile() ?? null;
}

export default function PrintPreview({
  title,
  rows,
  zoom = 1,
  onPlaceholderClick,
  onRemoveImage,
  onDropImage,
  onResizeRow,
}: Props) {
  const [hoveredItemId, setHoveredItemId] = useState<number | null>(null);
  const gridRefs = useRef<Record<number, HTMLDivElement | null>>({});

  useEffect(() => {
    if (!onDropImage) return;

    const handlePaste = (e: ClipboardEvent) => {
      if (hoveredItemId == null) return;
      const file = getImageFileFromClipboard(e.clipboardData);
      if (!file) return;
      e.preventDefault();
      onDropImage(hoveredItemId, file);
    };

    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, [hoveredItemId, onDropImage]);

  // 이미지 위에 마우스를 올린 채 Delete 키를 누르면 그 이미지를 삭제
  useEffect(() => {
    if (!onRemoveImage || hoveredItemId == null) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Delete") return;
      const el = e.target as HTMLElement | null;
      // 입력 중(항목명, 문구 등)에는 글자 삭제로 동작해야 함
      if (
        el &&
        (el.tagName === "INPUT" ||
          el.tagName === "TEXTAREA" ||
          el.tagName === "SELECT" ||
          el.isContentEditable)
      )
        return;
      const hovered = rows
        .flatMap((r) => r.items)
        .find((it) => it.id === hoveredItemId);
      if (!hovered?.image) return;
      e.preventDefault();
      onRemoveImage(hoveredItemId);
      toast.success("이미지를 삭제했습니다.");
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [hoveredItemId, rows, onRemoveImage]);

  /** 항목 사이 경계를 끌어 좌우 폭 조절 (index 번째와 index+1 번째 항목) */
  const startResize = (
    e: React.PointerEvent,
    row: ReceiptRow,
    index: number,
  ) => {
    const grid = gridRefs.current[row.id];
    if (!grid || !onResizeRow) return;
    e.preventDefault();
    const n = row.items.length;
    const base = row.widths?.length === n ? [...row.widths] : Array(n).fill(1);
    const totalFr = base.reduce((a, b) => a + b, 0);
    const startX = e.clientX;
    // 화면 배율(zoom)과 상관없이 화면 픽셀 기준으로 계산
    const visualW = grid.getBoundingClientRect().width;
    const usable = Math.max(
      1,
      visualW * ((grid.offsetWidth - GRID_GAP_PX * (n - 1)) / grid.offsetWidth),
    );
    const pair = base[index] + base[index + 1];

    const onMove = (ev: PointerEvent) => {
      const d = ((ev.clientX - startX) / usable) * totalFr;
      const left = Math.min(
        pair - MIN_WIDTH_FR,
        Math.max(MIN_WIDTH_FR, base[index] + d),
      );
      const next = [...base];
      next[index] = left;
      next[index + 1] = pair - left;
      onResizeRow(row.id, next);
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  return (
    <div
      id="print-area"
      className="flex w-full flex-wrap items-start justify-center gap-6"
    >
      {rows.map((row) => {
        const n = row.items.length;
        const widths =
          row.widths?.length === n ? row.widths : Array<number>(n).fill(1);
        return (
          <section
            key={row.id}
            style={{ zoom }}
            className="print-page flex min-h-[297mm] w-[210mm] shrink-0 flex-col rounded-sm bg-white p-8 shadow-[0_2px_16px_rgba(0,0,0,0.07)] box-border"
          >
            <h1 className="shrink-0 text-base font-bold leading-snug text-neutral-900">
              {title}
            </h1>
            <div
              ref={(el) => {
                gridRefs.current[row.id] = el;
              }}
              className="mt-5 grid min-h-0 flex-1 gap-4"
              style={{
                gridTemplateColumns: widths
                  .map((w) => `minmax(0, ${w}fr)`)
                  .join(" "),
              }}
            >
              {row.items.map((item, idx) => (
                <div key={item.id} className="relative h-full min-h-0">
                  <ReceiptCard
                    item={item}
                    isHovered={hoveredItemId === item.id}
                    onHoverChange={(hovered) => {
                      if (hovered) setHoveredItemId(item.id);
                      else
                        setHoveredItemId((prev) =>
                          prev === item.id ? null : prev,
                        );
                    }}
                    onPlaceholderClick={onPlaceholderClick}
                    onRemoveImage={onRemoveImage}
                    onDropImage={onDropImage}
                  />
                  {onResizeRow && idx < n - 1 && (
                    <div
                      role="separator"
                      aria-orientation="vertical"
                      aria-label="항목 폭 조절"
                      title="좌우로 끌어서 폭 조절"
                      onPointerDown={(e) => startResize(e, row, idx)}
                      onDoubleClick={() =>
                        onResizeRow(row.id, Array(n).fill(1))
                      }
                      className="group absolute top-0 -right-4 z-10 flex h-full w-4 cursor-col-resize touch-none justify-center print:hidden"
                    >
                      <div className="h-full w-1 rounded-full bg-transparent transition-colors group-hover:bg-blue-400 group-active:bg-blue-500" />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
