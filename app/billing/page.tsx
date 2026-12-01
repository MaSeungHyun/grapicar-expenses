"use client";

import expenseStore, { getTotalAmount } from "@/store/expense";
import userStore from "@/store/user";
import { useRef, useEffect } from "react";
import { newItem, newRow, PRINT_STYLE } from "./_lib/types";
import billingStore from "@/store/billing";
import billingViewStore from "@/store/billing-view";
import { useHydrated } from "@/lib/use-hydrated";
import { compressImage } from "@/lib/compress-image";
import { toast } from "sonner";
import { useStoreHistory } from "@/lib/use-store-history";
import EditorPanel from "./_components/editor-panel";
import PrintPreview from "./_components/print-preview";
import ZoomControl, { MAX, MIN } from "./_components/zoom-control";
import { cn } from "@/lib/utils";

export default function ReceiptPDF() {
  const year = new Date().getFullYear();
  const month = expenseStore((s) => s.month);
  const tableRows = expenseStore((s) => s.tableRows);
  const totalAmount = getTotalAmount(tableRows);
  const name = userStore((s) => s.name);
  const hydrated = useHydrated([userStore, expenseStore, billingStore, billingViewStore]);

  const autoTitle = `${year}-${month.toString().padStart(2, "0")}월 개인경비 사용내역 영수증(${name} / ${totalAmount.toLocaleString()}원)`;
  // 직접 고친 문구는 저장해 두되, 자동 문구(월/이름/합계)가 바뀌면 자동 문구로 되돌림
  const titleEdit = billingStore((s) => s.titleEdit);
  const setTitleEdit = billingStore((s) => s.setTitleEdit);
  const title =
    titleEdit && titleEdit.base === autoTitle ? titleEdit.value : autoTitle;
  const rows = billingStore((s) => s.rows);
  const imagesReady = billingStore((s) => s.imagesReady);
  const setRows = billingStore((s) => s.setRows);
  const panelOpen = billingViewStore((s) => s.panelOpen);
  const setPanelOpen = billingViewStore((s) => s.setPanelOpen);
  const zoom = billingViewStore((s) => s.zoom); // 화면에서만 축소 (인쇄는 항상 100%)
  const setZoom = billingViewStore((s) => s.setZoom);
  const fileRefs = useRef<Record<number, HTMLInputElement | null>>({});

  // PDF 미리보기 위에서 Ctrl+휠(트랙패드 핀치 포함)은 브라우저 전체가 아니라 미리보기만 확대/축소
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey) return;
      if (!(e.target instanceof Element) || !e.target.closest("main")) return;
      e.preventDefault();
      // 마우스 휠(±100)은 10%, 핀치(±수 px)는 잘게 반영
      const step = Math.max(-0.1, Math.min(0.1, -e.deltaY * 0.001));
      const { zoom, setZoom } = billingViewStore.getState();
      const next = Math.min(MAX / 100, Math.max(MIN / 100, zoom + step));
      setZoom(Math.round(next * 100) / 100);
    };
    // preventDefault 를 쓰려면 passive 가 아니어야 함
    window.addEventListener("wheel", onWheel, { passive: false });
    return () => window.removeEventListener("wheel", onWheel);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    billingStore.getState().syncWithExpenses(expenseStore.getState().tableRows);
  }, [hydrated]);

  // Ctrl/Cmd+Z 되돌리기 (최대 20단계). 경비 동기화 직후 상태를 기준점으로 삼음
  useStoreHistory({
    store: billingStore,
    select: (s) => s.rows,
    apply: (rows) => ({ rows }),
    // 저장된 사진이 모두 채워진 뒤부터 기록 (불러오는 과정이 되돌리기에 섞이지 않게)
    enabled: hydrated && imagesReady,
  });

  const handlePrint = () => {
    if (!billingStore.getState().imagesReady) {
      toast.info("저장된 사진을 불러오는 중입니다. 잠시 후 다시 눌러 주세요.");
      return;
    }
    // 사진이 비어 있는 항목이 있으면 저장 전에 한 번 더 확인
    const hasEmptyImage = rows.some((row) =>
      row.items.some((item) => !item.image),
    );
    if (
      hasEmptyImage &&
      !window.confirm("자료가 부족한 항목이 있습니다. PDF로 저장하시겠습니까?")
    ) {
      return;
    }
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
    // 큰 사진은 줄여서 저장 (불러오기/저장 속도와 용량 절감)
    compressImage(file)
      .then((image) => {
        updateItem(rowId, itemId, { image });
      })
      .catch(() => toast.error("이미지를 불러오지 못했습니다."))
      .finally(() => {
        const input = fileRefs.current[itemId];
        if (input) input.value = "";
      });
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
    // 문구 없이 배경만 보여 줌 (복원이 끝나면 바로 화면이 나타남)
    return <div className="min-h-screen w-full bg-background" />;
  }

  return (
    <div className="min-h-screen w-full min-w-0 bg-background font-sans box-border">
      <style>{PRINT_STYLE}</style>
      <EditorPanel
        isOpen={panelOpen}
        onToggle={() => setPanelOpen(!panelOpen)}
        title={title}
        rows={rows}
        fileRefs={fileRefs}
        onTitleChange={(v) => setTitleEdit({ value: v, base: autoTitle })}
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
