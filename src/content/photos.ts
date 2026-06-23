/* ============================================================
   사진 manifest (단일 소스)
   - 사진은 전부 여기서만 관리합니다.
   - 빌드 포함 방식: 최적화본(WebP)을 public/images/ 에 두고 src 로 참조.
   - 나중에 R2 등 외부 CDN으로 이전 시 PHOTO_BASE 한 줄만 R2 주소로 바꾸면 됩니다.
   - 최적화: `npm run images` (scripts/optimize-images.mjs)
   OWNER: 개발3팀(구조/최적화) · 사진 목록/캡션 협업: 개발2팀
   ============================================================ */
import type { Photo } from "./content.types";

// ponytail: R2/외부 CDN으로 이전할 경우 이 PHOTO_BASE 상수 한 줄만 외부 주소로 교체하면 됩니다.
export const PHOTO_BASE = "/images";
export const photoUrl = (src: string): string => `${PHOTO_BASE}/${src}`;

/**
 * [개발2팀 협업용] 사진 + 기록(주마등 추억 벽)
 * - 원본 사진을 'raw-images/' 폴더에 넣고 'npm run images' 실행 후 src 에 파일명 기입.
 * - date: 사진 시점 / record: 사진을 탭하면 확대 카드에 뜨는 추억 메모(사용자 지정).
 */
export const galleryPhotos: Photo[] = [
  {
    src: "placeholder-1.webp",
    alt: "두 사람의 추억 사진 1",
    caption: "처음 함께한 날",
    date: "2021.04",
    record: "어색하게 마주 앉아 커피를 시켰던 그날. 네가 웃을 때 나도 모르게 따라 웃었어.",
  },
  {
    src: "placeholder-2.webp",
    alt: "두 사람의 추억 사진 2",
    caption: "그해 여름",
    date: "2022.08",
    record: "바다 앞에서 네가 신나서 뛰어가던 뒷모습. 그 장면을 아직도 자주 떠올려.",
  },
  {
    src: "placeholder-3.webp",
    alt: "두 사람의 추억 사진 3",
    caption: "평범했던 어느 하루",
    date: "2023.11",
    record: "특별할 것 없던 저녁 산책. 그런 평범함이 너랑은 늘 특별했어.",
  },
];
