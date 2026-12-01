"use client";

import { ChevronDown, ChevronRight, Plus, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ReceiptRow } from "../_lib/types";
import ItemBlock from "./item-block";

type Props = {
  row: ReceiptRow;
  rowIndex: number;
  totalRows: number;
  /** 펼쳐진 행(편집 중). 나머지는 한 줄 요약으로 접힘 */
  open: boolean;
  onToggle: () => void;
  fileRefs: React.MutableRefObject<Record<number, HTMLInputElement | null>>;
  onAddItem: (rowId: number) => void;
  onRemoveRow: (rowId: number) => void;
  onUpdateItem: (
    rowId: number,
    itemId: number,
    patch: { label?: string; image?: string | null },
  ) => void;
  onRemoveItem: (rowId: number, itemId: number) => void;
  onImage: (rowId: number, itemId: number, file: File) => void;
};

const deleteRowClass =
  "flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-[7px] text-muted-foreground transition-colors hover:bg-destructive hover:text-white active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-muted-foreground";

export default function RowBlock({
  row,
  rowIndex,
  totalRows,
  open,
  onToggle,
  fileRefs,
  onAddItem,
  onRemoveRow,
  onUpdateItem,
  onRemoveItem,
  onImage,
}: Props) {
  const first = row.items[0]?.label.trim() || "항목명";
  const summary =
    row.items.length > 1 ? `${first} 외 ${row.items.length - 1}` : first;

  return (
    <div
      className={cn(
        "overflow-hidden rounded-[11px] border bg-card transition-colors",
        "border-border",
      )}
    >
      {/* 파일 선택 입력은 접힌 행에서도 항상 있어야 함 (미리보기에서 클릭해도 열리도록) */}
      {row.items.map((item) => (
        <input
          key={item.id}
          type="file"
          accept="image/*"
          className="hidden"
          ref={(el) => {
            fileRefs.current[item.id] = el;
          }}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onImage(row.id, item.id, file);
          }}
        />
      ))}

      <div
        className={cn(
          "flex h-[38px] items-center gap-1.5 px-1.5",
          open && "bg-primary/10",
        )}
      >
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 self-stretch rounded-[8px] px-1 text-left"
        >
          {open ? (
            <ChevronDown className="size-4 shrink-0 text-primary" />
          ) : (
            <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
          )}
          <span
            className={cn(
              "shrink-0 text-xs font-bold",
              open ? "text-primary" : "text-foreground",
            )}
          >
            행 {rowIndex + 1}
          </span>
          {open ? (
            <span className="text-[11px] text-muted-foreground">
              항목 {row.items.length}/3
            </span>
          ) : (
            <>
              <span className="min-w-0 flex-1 truncate text-xs text-muted-foreground">
                {summary}
              </span>
              <span className="flex shrink-0 gap-[3px]">
                {row.items.map((item) => (
                  <span
                    key={item.id}
                    className={`size-[7px] rounded-full ${item.image ? "bg-emerald-500" : "bg-amber-500"}`}
                  />
                ))}
              </span>
            </>
          )}
        </button>

        {open && row.items.length < 3 && (
          <button
            type="button"
            onClick={() => onAddItem(row.id)}
            className="flex h-6 shrink-0 cursor-pointer items-center gap-0.5 rounded-[7px] border border-border bg-card px-2 text-[11px] font-bold text-foreground transition-colors hover:border-primary hover:text-primary"
          >
            <Plus className="size-3" strokeWidth={2.6} />
            항목
          </button>
        )}
        <button
          type="button"
          onClick={() => onRemoveRow(row.id)}
          disabled={totalRows === 1}
          title="행 삭제"
          aria-label="행 삭제"
          className={deleteRowClass}
        >
          <Trash2 className="size-3.5" />
        </button>
      </div>

      {open && (
        <div className="flex flex-col border-t border-border px-2 py-1">
          {row.items.map((item) => (
            <ItemBlock
              key={item.id}
              item={item}
              onTriggerUpload={() => fileRefs.current[item.id]?.click()}
              onLabelChange={(label) =>
                onUpdateItem(row.id, item.id, { label })
              }
              onRemove={() => onRemoveItem(row.id, item.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
