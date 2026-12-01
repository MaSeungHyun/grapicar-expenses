import {
  IMAGE_MARKER,
  isImageReady,
  type ReceiptItem,
  type ReceiptRow,
} from "@/app/billing/_lib/types";
import { idbDelete, idbGet, idbKeys, idbPut } from "@/lib/idb-storage";
import billingStore from "./billing";

/**
 * 영수증 사진은 rows(JSON)에 넣지 않고 IndexedDB 에 사진마다 따로(Blob) 저장합니다.
 *  - rows 는 가벼워져 페이지가 바로 뜸 (사진 본문을 통째로 읽고 JSON 파싱하지 않음)
 *  - 사진은 화면이 뜬 뒤 하나씩 채워짐
 * 저장 키는 경비 행 id(sourceId)가 있으면 그것, 없으면 항목 id.
 */
const PREFIX = "img:";
const keyOf = (item: ReceiptItem) => PREFIX + (item.sourceId ?? String(item.id));
const itemsOf = (rows: ReceiptRow[]) => rows.flatMap((r) => r.items);

/** 지금 IndexedDB 에 들어 있는 사진 키 */
const stored = new Set<string>();
/** 키별로 마지막에 저장했거나 불러온 사진 값 (같으면 다시 저장하지 않음) */
const synced = new Map<string, string>();

async function toBlob(image: string): Promise<Blob> {
  return (await fetch(image)).blob();
}

async function save(item: ReceiptItem) {
  const key = keyOf(item);
  const image = item.image as string;
  synced.set(key, image);
  const ok = await idbPut(key, await toBlob(image));
  if (ok) stored.add(key);
}

/** rows 가 바뀔 때마다 새/바뀐 사진은 저장하고, 없어진 사진은 지움 */
function syncImages(rows: ReceiptRow[]) {
  const alive = new Set<string>();
  for (const item of itemsOf(rows)) {
    const key = keyOf(item);
    alive.add(key);
    if (isImageReady(item.image)) {
      if (synced.get(key) !== item.image) void save(item);
    } else if (item.image === null && (stored.has(key) || synced.has(key))) {
      synced.delete(key);
      stored.delete(key);
      void idbDelete(key);
    }
  }
  for (const key of [...stored]) {
    if (!alive.has(key)) {
      stored.delete(key);
      synced.delete(key);
      void idbDelete(key);
    }
  }
}

let started = false;

/** 영수증 스토어 복원 직후 한 번 호출: 사진 저장 감시를 켜고 저장된 사진을 불러옴 */
export async function initBillingImages() {
  if (started || typeof indexedDB === "undefined") return;
  started = true;
  try {
    (await idbKeys(PREFIX)).forEach((k) => stored.add(k));

    // 이전 방식(rows 안에 사진 본문)으로 저장된 데이터는 새 방식으로 옮김
    const legacy = itemsOf(billingStore.getState().rows).some((it) =>
      isImageReady(it.image),
    );
    syncImages(billingStore.getState().rows);
    billingStore.subscribe((state, prev) => {
      if (state.rows !== prev.rows) syncImages(state.rows);
    });
    // rows 를 한 번 다시 저장해, 저장된 쪽에서 사진 본문을 덜어냄
    if (legacy) billingStore.setState((s) => ({ rows: [...s.rows] }));

    const pending = itemsOf(billingStore.getState().rows).filter(
      (it) => it.image === IMAGE_MARKER,
    );
    await Promise.all(
      pending.map(async (item) => {
        const key = keyOf(item);
        const blob = await idbGet<Blob>(key);
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        synced.set(key, url);
        billingStore.setState((s) => ({
          rows: s.rows.map((row) => ({
            ...row,
            items: row.items.map((it) =>
              keyOf(it) === key && it.image === IMAGE_MARKER
                ? { ...it, image: url }
                : it,
            ),
          })),
        }));
      }),
    );

    // 불러오지 못한 사진 표시는 빈 칸으로, 어디서도 안 쓰는 사진은 지움
    const rows = billingStore.getState().rows;
    const lost = itemsOf(rows).some((it) => it.image === IMAGE_MARKER);
    if (lost) {
      billingStore.setState({
        rows: rows.map((row) => ({
          ...row,
          items: row.items.map((it) =>
            it.image === IMAGE_MARKER ? { ...it, image: null } : it,
          ),
        })),
      });
    }
    syncImages(billingStore.getState().rows);
  } finally {
    billingStore.setState({ imagesReady: true });
  }
}
