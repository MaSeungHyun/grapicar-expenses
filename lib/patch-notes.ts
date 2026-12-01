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
    version: "1.2.0",
    date: "2026-12-01",
    changes: [
      { type: "new", text: "되돌리기: Ctrl+Z (다시 실행: Ctrl+Shift+Z). 경비 내역과 영수증 편집에서 각각 최근 20단계까지" },
      { type: "new", text: "문의하기: 사이드바에서 이메일 주소를 확인하고 복사하거나 메일 앱으로 바로 보낼 수 있습니다" },
      { type: "new", text: "PDF 미리보기 확대: 미리보기 위에서 Ctrl+휠을 하면 브라우저 전체가 아닌 미리보기만 확대/축소됩니다" },
      { type: "improved", text: "저장 안내: 입력한 정보는 이 기기의 브라우저(로컬 저장소)에만 저장되며, 마지막 저장 후 최대 7일간 보관됩니다" },
      { type: "fixed", text: "Bug: 사진이 많을 때 영수증 페이지가 느리게 뜨고 확대 슬라이더가 버벅이던 현상 개선" },
    ],
  },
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
