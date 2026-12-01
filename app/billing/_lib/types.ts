export type ReceiptItem = {
  id: number;
  label: string;
  image: string | null;
  /** 연결된 경비 표 행 id (적요 동기화 시 이미지 유지용) */
  sourceId?: string;
};

export type ReceiptRow = {
  id: number;
  items: ReceiptItem[];
  /** 항목들의 좌우 폭 비율(fr). 없으면 같은 폭. 항목 수가 바뀌면 초기화 */
  widths?: number[];
};

export const newItem = (): ReceiptItem => ({
  id: Date.now() + Math.random(),
  label: "항목명",
  image: null,
});

export const newRow = (): ReceiptRow => ({
  id: Date.now(),
  items: [newItem()],
});

export const PRINT_STYLE = `
  @media print {
    @page {
      size: A4;
      margin: 12mm;
    }
    body { background: #fff !important; }
    body * { visibility: hidden; }
    #print-area, #print-area * { visibility: visible; }
    #print-area {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      display: block !important;
      gap: 0 !important;
      background: transparent !important;
      box-shadow: none !important;
    }
    .print-page {
      width: 100% !important;
      zoom: 1 !important;
      break-after: page;
      page-break-after: always;
      min-height: auto !important;
      height: 100vh;
      margin: 0 !important;
      padding: 0 !important;
      border-radius: 0 !important;
      box-shadow: none !important;
    }
    .print-page:last-child {
      break-after: auto;
      page-break-after: auto;
    }
  }
`;
