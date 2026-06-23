/* ============================================================
   사진 manifest (단일 소스)
   - 사진은 전부 여기서만 관리합니다.
   - 빌드 포함 방식: 최적화본(WebP)을 public/images/ 에 두고 src 로 참조.
   - 나중에 R2 등 외부 CDN으로 이전 시 PHOTO_BASE 한 줄만 R2 주소로 바꾸면 됩니다.
   - 최적화: `npm run images` (scripts/optimize-images.mjs)
   OWNER: 개발3팀(구조/최적화) · 사진 목록/캡션 협업: 개발2팀
   ============================================================ */
import type { Photo } from "./content.types";

/** 
 * 이미지 base 경로 (단일 소스).
 * 로컬 개발 시에는 "/images" 이며, 외부 스토리지(R2/S3/Cloudinary 등)로 
 * 이전할 경우 해당 CDN 주소(예: "https://cdn.my-wedding.pages.dev/images")로 대체합니다.
 * 
 * 대안: 환경 변수(VITE_PHOTO_BASE)가 지정되어 있다면 이를 우선하여 사용합니다.
 */
export const PHOTO_BASE = import.meta.env.VITE_PHOTO_BASE || "/images";

/**
 * 이미지 원본 파일명 혹은 절대 경로를 기반으로 완성된 주소를 반환합니다.
 * 절대 경로(http://, https://, data:)로 시작하는 리소스는 PHOTO_BASE를 적용하지 않고 그대로 반환합니다.
 */
export const photoUrl = (src: string): string => {
  if (/^(https?:\/\/|data:)/i.test(src)) {
    return src;
  }
  // PHOTO_BASE의 끝 슬래시 여부에 상관없이 안전하게 경로를 조립합니다.
  const base = PHOTO_BASE.endsWith("/") ? PHOTO_BASE.slice(0, -1) : PHOTO_BASE;
  const path = src.startsWith("/") ? src : `/${src}`;
  return `${base}${path}`;
};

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
