"use client";

import { X } from "lucide-react";
import { isImageReady, type ReceiptItem } from "../_lib/types";

type Props = {
  item: ReceiptItem;
  isHovered?: boolean;
  onHoverChange?: (hovered: boolean) => void;
  onPlaceholderClick?: (itemId: number) => void;
  onRemoveImage?: (itemId: number) => void;
  onDropImage?: (itemId: number, file: File) => void;
};

export default function ReceiptCard({
  item,
  isHovered = false,
  onHoverChange,
  onPlaceholderClick,
  onRemoveImage,
  onDropImage,
}: Props) {
  const canAttach = Boolean(onDropImage);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex h-12 shrink-0 items-center justify-center overflow-hidden border border-neutral-800 border-b-0 bg-white px-3 py-2 text-center text-sm leading-relaxed text-neutral-900 whitespace-pre-line">
        {item.label}
      </div>
      <div
        className={`flex min-h-0 flex-1 items-center justify-center overflow-hidden border border-neutral-800 bg-neutral-50 outline-none ${canAttach ? "cursor-pointer hover:bg-neutral-100" : ""} ${isHovered && canAttach ? "ring-2 ring-blue-400 ring-inset bg-neutral-100" : ""}`}
        onMouseEnter={() => onHoverChange?.(true)}
        onMouseLeave={() => onHoverChange?.(false)}
        onClick={
          onPlaceholderClick && !item.image
            ? () => onPlaceholderClick(item.id)
            : undefined
        }
        onKeyDown={
          onPlaceholderClick && !item.image
            ? (e) => e.key === "Enter" && onPlaceholderClick(item.id)
            : undefined
        }
        onDragOver={(e) => {
          if (!onDropImage) return;
          e.preventDefault();
          e.dataTransfer.dropEffect = "copy";
        }}
        onDrop={(e) => {
          if (!onDropImage) return;
          e.preventDefault();
          const files = Array.from(e.dataTransfer.files);
          const file = files.find((f) =>
            ["image/png", "image/jpeg", "image/jpg", "image/webp"].includes(
              f.type,
            ),
          );
          if (file) {
            onDropImage(item.id, file);
          }
        }}
      >
        {item.image && !isImageReady(item.image) ? (
          // 저장된 사진을 불러오는 중: 문구 없이 빈 칸으로
          <div className="h-full w-full animate-pulse bg-neutral-100 print:hidden" />
        ) : item.image ? (
          <div className="group relative box-border flex h-full w-full flex-1 items-center justify-center p-2">
            {/* eslint-disable-next-line @next/next/no-img-element -- data URL from FileReader */}
            <img
              src={item.image}
              alt={item.label}
              className="block max-h-full max-w-full object-contain"
            />
            {onRemoveImage && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onRemoveImage(item.id);
                }}
                className="absolute right-1 top-1 z-10 cursor-pointer rounded-full bg-white p-1 opacity-0 shadow transition-opacity hover:bg-neutral-100 hover:opacity-100 focus:opacity-100 group-hover:opacity-100"
                aria-label="이미지 삭제"
              >
                <X className="h-5 w-5 text-neutral-600" />
              </button>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center">
            <div className="flex flex-col items-center justify-center">
              <span className="text-center text-lg font-medium text-neutral-800">
                영수증 첨부
              </span>
            </div>
            <div className="mt-10 flex flex-col  text-left">
              <span className="text-sm font-bold text-blue-500">
                방법 ☝🏻 - 클릭 : 파일 선택
              </span>
              <br />
              <span className="text-sm font-bold text-blue-500">
                방법 ✌🏻 - Ctrl + V (마우스 올린 상태) : 붙여넣기
              </span>
              <br />
              <span className="text-sm font-bold text-blue-500">
                방법 👌🏻 - 파일 드래그 앤 드롭
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
