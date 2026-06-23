/* ============================================================
   콘텐츠 스키마 (CONTRACT)
   ⚠️ 이 타입은 모든 팀이 의존하는 데이터 컨트랙트입니다.
      섹션 컴포넌트는 이 타입을 통해서만 콘텐츠를 읽습니다.
      스키마 변경이 필요하면 메인 통합실과 합의 후 변경하세요.
   ============================================================ */

export interface CoupleNames {
  /** 보내는 이(나) */
  from: string;
  /** 받는 이(너) */
  to: string;
}

export interface OpeningContent {
  kicker: string;
  /** 큰 카피 — 줄 단위 배열 */
  lines: string[];
}

export interface OurStartContent {
  /** 처음 만난 날 (자유 표기) */
  date: string;
  place: string;
  story: string;
}

export interface GalleryContent {
  heading: string;
  note?: string;
}

export interface InvitationContent {
  eyebrow: string;
  headline: string;
  sub: string;
}

export interface ProposeContent {
  /** 프로포즈 편지 — 문단 배열 (권장 200~400자) */
  letter: string[];
  question: string;
  yesLabel: string;
  noLabel: string;
  /** Yes 이후 메시지 */
  afterYes: string;
}

export interface EndingContent {
  message: string;
}

export interface BgmContent {
  /** public 기준 경로 (예: /audio/bgm.mp3) */
  src: string;
  label: string;
}

/** 사진 한 장 (manifest 항목) — photos.ts 에서 사용 */
export interface Photo {
  /** 파일명 (PHOTO_BASE 기준) */
  src: string;
  /** 접근성 대체 텍스트 (필수) */
  alt: string;
  /** 짧은 제목/캡션 */
  caption?: string;
  /** 사진의 시점 (예: "2021.04") */
  date?: string;
  /** 탭 시 펼쳐지는 기록(추억 메모) — 사용자가 지정 */
  record?: string;
  width?: number;
  height?: number;
}

/** 사이트 전체 콘텐츠 (사진 manifest 제외 — photos.ts 참조) */
export interface SiteContent {
  couple: CoupleNames;
  meetDate: string;
  opening: OpeningContent;
  ourStart: OurStartContent;
  gallery: GalleryContent;
  invitation: InvitationContent;
  propose: ProposeContent;
  ending: EndingContent;
  bgm?: BgmContent;
}
