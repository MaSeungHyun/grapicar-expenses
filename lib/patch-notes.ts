export type PatchNote = {
  version: string;
  /** yyyy-MM-dd */
  date: string;
  /** 사용자에게 보이는 변경 사항 */
  changes: { type: "new" | "improved" | "fixed"; text: string }[];
};

/** 최신 버전이 맨 위. 새 패치를 추가할 때는 배열 맨 앞에 넣으세요. */
export const PATCH_NOTES: PatchNote[] = [
  {
    version: "1.1.0",
    date: "2026-12-01",
    changes: [
      { type: "new", text: "디자인 변경: 사이드바 메뉴, 라이트/다크 모드 지원" },
      { type: "improved", text: "아이콘 변경: 이미 설치한 앱은 삭제 후 다시 설치(홈 화면 추가)해야 새 아이콘이 보입니다" },
      { type: "new", text: "PDF 저장명 자동 생성: '개인경비영수증_이름_날짜' 형식" },
      { type: "fixed", text: "Bug: PDF 상단 타이틀이 수정되지 않던 현상 개선" },
    ],
  },
  {
    version: "1.0.0",
    date: "2026-11-30",
    changes: [
      { type: "new", text: "영수증 PDF 만들기: 클릭, 붙여넣기(Ctrl+V), 드래그 앤 드롭으로 이미지 첨부" },
      { type: "new", text: "기안서 제목 및 PDF 파일명 복사 지원" },
      { type: "new", text: "경비 내역 HTML 복사" },
    ],
  },
];

export const LATEST_VERSION = PATCH_NOTES[0].version;
