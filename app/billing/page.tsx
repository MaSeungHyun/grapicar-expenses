"use client";

import expenseStore, { getTotalAmount } from "@/store/expense";
import userStore from "@/store/user";
import { useState, useRef, useEffect } from "react";
import { newItem, newRow, PRINT_STYLE } from "./_lib/types";
import billingStore from "@/store/billing";
import { useHydrated } from "@/lib/use-hydrated";
import EditorPanel from "./_components/editor-panel";
import PrintPreview from "./_components/print-preview";
import ZoomControl from "./_components/zoom-control";
import { cn } from "@/lib/utils";

export default function ReceiptPDF() {
  const year = new Date().getFullYear();
  const month = expenseStore((s) => s.month);
  const tableRows = expenseStore((s) => s.tableRows);
  const totalAmount = getTotalAmount(tableRows);
  const name = userStore((s) => s.name);
  const hydrated = useHydrated([userStore, expenseStore, billingStore]);

  const [title, setTitle] = useState(
    `${year}-${month.toString().padStart(2, "0")}월 개인경비 사용내역 영수증(${name} / ${totalAmount.toLocaleString()}원)`,
  );
  const rows = billingStore((s) => s.rows);
  const setRows = billingStore((s) => s.setRows);
  const [panelOpen, setPanelOpen] = useState(true);
  const [zoom, setZoom] = useState(0.6); // 화면에서만 축소 (인쇄는 항상 100%)
  const fileRefs = useRef<Record<number, HTMLInputElement | null>>({});

  useEffect(() => {
    setTitle(
      `${year}-${month.toString().padStart(2, "0")}월 개인경비 사용내역 영수증(${name} / ${totalAmount.toLocaleString()}원)`,
    );
  }, [year, month, name, totalAmount]);

  useEffect(() => {
    if (!hydrated) return;
    billingStore.getState().syncWithExpenses(expenseStore.getState().tableRows);
  }, [hydrated]);

  const handlePrint = () => {
    // 브라우저는 document.title 을 PDF 기본 파일명으로 사용 (".pdf" 는 자동으로 붙음)
    // 형식: 개인경비영수증_이름_yyyyMMdd
    const now = new Date();
    const yyyyMMdd = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
    const safeName = name.trim().replace(/[\\/:*?"<>|]/g, "");
    const prevTitle = document.title;
    document.title = `개인경비영수증_${safeName}_${yyyyMMdd}`;
    window.addEventListener(
      "afterprint",
      () => {
        document.title = prevTitle;
      },
      { once: true },
    );
    window.print();
  };

  const updateItem = (
    rowId: number,
    itemId: number,
    patch: { label?: string; image?: string | null },
  ) => {
    setRows((prev) =>
      prev.map((row) =>
        row.id === rowId
          ? {
              ...row,
              items: row.items.map((it) =>
                it.id === itemId ? { ...it, ...patch } : it,
              ),
            }
          : row,
      ),
    );
  };

  const handleImage = (rowId: number, itemId: number, file: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result;
      updateItem(rowId, itemId, {
        image: typeof result === "string" ? result : null,
      });
      const input = fileRefs.current[itemId];
      if (input) input.value = "";
    };
    reader.readAsDataURL(file);
  };

  const addItemToRow = (rowId: number) => {
    setRows((prev) =>
      prev.map((row) =>
        row.id === rowId && row.items.length < 3
          ? { ...row, items: [...row.items, newItem()], widths: undefined }
          : row,
      ),
    );
  };

  const removeItem = (rowId: number, itemId: number) => {
    setRows((prev) =>
      prev.flatMap((row) => {
        if (row.id !== rowId) return [row];
        const items = row.items.filter((it) => it.id !== itemId);
        return items.length === 0 ? [] : [{ ...row, items, widths: undefined }];
      }),
    );
  };

  const resizeRow = (rowId: number, widths: number[]) => {
    setRows((prev) => prev.map((r) => (r.id === rowId ? { ...r, widths } : r)));
  };

  const removeRow = (rowId: number) => {
    if (rows.length === 1) return;
    setRows((prev) => prev.filter((r) => r.id !== rowId));
  };

  const removeImage = (itemId: number) => {
    const row = rows.find((r) => r.items.some((it) => it.id === itemId));
    if (row) updateItem(row.id, itemId, { image: null });
    const input = fileRefs.current[itemId];
    if (input) input.value = "";
  };

  const handleDropImage = (itemId: number, file: File) => {
    const row = rows.find((r) => r.items.some((it) => it.id === itemId));
    if (!row) return;
    handleImage(row.id, itemId, file);
  };

  if (!hydrated || rows.length === 0) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-background text-sm text-muted-foreground">
        불러오는 중...
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full min-w-0 bg-background font-sans box-border">
      <style>{PRINT_STYLE}</style>
      <EditorPanel
        isOpen={panelOpen}
        onToggle={() => setPanelOpen((o) => !o)}
        title={title}
        rows={rows}
        fileRefs={fileRefs}
        onTitleChange={setTitle}
        onAddRow={() => setRows((prev) => [...prev, newRow()])}
        onAddItem={addItemToRow}
        onRemoveRow={removeRow}
        onUpdateItem={updateItem}
        onRemoveItem={removeItem}
        onImage={handleImage}
        onPrint={handlePrint}
      />
      <main
        className={cn(
          "min-h-screen transition-all duration-200",
          panelOpen ? "pl-[300px]" : "pl-0",
        )}
      >
        <p className="px-8 pt-6 text-center text-xs text-muted-foreground print:hidden">
          한 행에 항목이 2개 이상이면 사이를 끌어서 좌우 폭을 조절할 수 있어요
          (더블클릭: 같은 폭으로)
        </p>
        <div className="flex w-full gap-6 p-8">
          <PrintPreview
            title={title}
            rows={rows}
            zoom={zoom}
            onResizeRow={resizeRow}
            onPlaceholderClick={(itemId) => fileRefs.current[itemId]?.click()}
            onRemoveImage={removeImage}
            onDropImage={handleDropImage}
          />
        </div>
      </main>
      <ZoomControl value={zoom} onChange={setZoom} />
    </div>
  );
}
