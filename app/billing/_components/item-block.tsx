"use client";

import { ImageIcon, Trash2, Upload } from "lucide-react";
import { isImageReady, type ReceiptItem } from "../_lib/types";

type Props = {
  item: ReceiptItem;
  onTriggerUpload: () => void;
  onLabelChange: (label: string) => void;
  onRemove: () => void;
};

/** 한 줄짜리 항목: 썸네일 · 항목명 · 상태 점 · 이미지 첨부/변경 · 삭제 */
export default function ItemBlock({
  item,
  onTriggerUpload,
  onLabelChange,
  onRemove,
}: Props) {
  const attached = Boolean(item.image);

  return (
    <div className="flex items-center gap-2 py-1">
      <div className="flex h-[26px] w-[20px] shrink-0 items-center justify-center overflow-hidden rounded-sm border border-dashed border-input bg-muted text-muted-foreground has-[img]:border-solid">
        {isImageReady(item.image) ? (
          // eslint-disable-next-line @next/next/no-img-element -- data URL from FileReader
          <img
            src={item.image}
            alt=""
            className="size-full object-cover"
          />
        ) : (
          <ImageIcon className={attached ? "size-3 animate-pulse" : "size-3"} />
        )}
      </div>

      <textarea
        value={item.label}
        onChange={(e) => onLabelChange(e.target.value)}
        rows={1}
        aria-label="항목명"
        className="max-h-16 min-h-7 min-w-0 flex-1 resize-none rounded-sm border border-input bg-background px-2 py-[5px] text-xs leading-tight text-foreground outline-none [field-sizing:content] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/40"
      />

      <span
        title={attached ? "영수증 첨부됨" : "영수증 비어 있음"}
        className={`size-[7px] shrink-0 rounded-full ${attached ? "bg-emerald-500" : "bg-amber-500"}`}
      />

      <button
        type="button"
        onClick={onTriggerUpload}
        title={attached ? "이미지 변경" : "이미지 첨부"}
        aria-label={attached ? "이미지 변경" : "이미지 첨부"}
        className="flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-sm border border-border text-muted-foreground transition-colors hover:border-primary hover:bg-primary/10 hover:text-primary"
      >
        <Upload className="size-3.5" />
      </button>
      <button
        type="button"
        onClick={onRemove}
        title="항목 삭제"
        aria-label="항목 삭제"
        className="flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-destructive hover:text-white active:scale-95"
      >
        <Trash2 className="size-3.5" />
      </button>
    </div>
  );
}
