const MAX_SIDE = 2400; // 인쇄·확대해서 봐도 글씨가 읽히는 크기
const QUALITY = 0.92;

const readAsDataURL = (file: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });

/**
 * 이미지를 긴 변 2400px 이하의 JPEG 데이터 URL 로 줄입니다.
 * 저장소(IndexedDB) 용량, 불러오는 시간, 되돌리기 메모리를 크게 줄여 줍니다.
 * 줄인 결과가 원본보다 크거나 실패하면 원본을 그대로 돌려줍니다.
 */
export async function compressImage(file: File): Promise<string> {
  const original = await readAsDataURL(file);
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) return original;
    ctx.fillStyle = "#fff"; // 투명 PNG 는 흰 배경으로
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const compressed = canvas.toDataURL("image/jpeg", QUALITY);
    return compressed.length < original.length ? compressed : original;
  } catch {
    return original;
  }
}
