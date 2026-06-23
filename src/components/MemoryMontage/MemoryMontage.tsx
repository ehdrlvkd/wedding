// OWNER: 개발3팀 (주마등 연출 + 추억 벽 + 탭 확대 카드)
import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import type { Photo } from "@/content/content.types";
import { photoUrl } from "@/content/photos";
import styles from "./MemoryMontage.module.css";

export interface MemoryMontageProps {
  /** "응, 좋아" 이후 true → 연출 시작 */
  active: boolean;
  /** 주마등에 펼쳐질 사진들 */
  photos: Photo[];
  /** 상단/마무리에 쓸 제목 (예: "함께한 순간들") */
  title?: string;
  /** 연출을 닫고 다음(엔딩)으로 진행 */
  onClose?: () => void;
}

// 흩뿌려진 폴라로이드 느낌을 위해 인덱스 기반으로 엇갈리는 고유 틸트 각도 매핑
const TILT_ANGLES = [-4, 3, -2.5, 4, -3.5, 2, -4.5, 3.5, -2, 4.5];

export function MemoryMontage({ active, photos, title, onClose }: MemoryMontageProps) {
  const [phase, setPhase] = useState<"montage" | "wall">("montage");
  const [montageIndex, setMontageIndex] = useState(0);
  const [selected, setSelected] = useState<Photo | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  
  const modalRef = useRef<HTMLDivElement>(null);
  const triggerButtonRef = useRef<HTMLButtonElement | null>(null);

  // 1. OS 모션 감소(prefers-reduced-motion) 설정 감지
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mediaQuery.matches);

    const handleChange = (e: MediaQueryListEvent) => {
      setReducedMotion(e.matches);
    };
    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  // 2. Phase 1 (주마등) ➔ Phase 2 (추억 벽) 애니메이션 시퀀스 제어
  useEffect(() => {
    if (!active) return;

    // 모션 감소 옵션 활성화 시 즉시 추억 벽으로 진입
    if (reducedMotion) {
      setPhase("wall");
      return;
    }

    setPhase("montage");
    setMontageIndex(0);

    let current = 0;
    // 각 사진당 2.5초 노출하며 주마등 연출
    const interval = setInterval(() => {
      current += 1;
      if (current < photos.length) {
        setMontageIndex(current);
      } else {
        clearInterval(interval);
        setPhase("wall");
      }
    }, 2500);

    return () => clearInterval(interval);
  }, [active, photos, reducedMotion]);

  // 3. 확대 모달 접근성 기능 (ESC 닫기 & Focus Trap)
  useEffect(() => {
    if (!selected) {
      // 모달이 닫히면 이전의 활성 버튼으로 포커스 복원
      triggerButtonRef.current?.focus();
      return;
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelected(null);
        return;
      }

      if (e.key === "Tab") {
        if (!modalRef.current) return;
        const focusable = modalRef.current.querySelectorAll<HTMLElement>(
          'button, [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey) { // Shift + Tab
          if (document.activeElement === first) {
            last.focus();
            e.preventDefault();
          }
        } else { // Tab
          if (document.activeElement === last) {
            first.focus();
            e.preventDefault();
          }
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    
    // 모달이 마운트되면 모달 내부 첫 번째 포커스 가능한 요소(닫기 버튼)에 초점 강제
    const timer = setTimeout(() => {
      const focusable = modalRef.current?.querySelector("button");
      if (focusable) {
        focusable.focus();
      }
    }, 50);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      clearTimeout(timer);
    };
  }, [selected]);

  // 연출 비활성화 상태이면 렌더링하지 않음
  if (!active) return null;

  const handlePhotoClick = (photo: Photo, e: React.MouseEvent<HTMLButtonElement>) => {
    // 웹 접근성을 위해 모달을 열게 한 트리거 요소를 저장해둠
    triggerButtonRef.current = e.currentTarget;
    setSelected(photo);
  };

  const activePhoto = photos[montageIndex];

  return createPortal(
    <div className={styles.overlay} role="region" aria-label="추억의 주마등 및 갤러리">
      {/* Phase 1: 주마등 연출 */}
      {phase === "montage" && activePhoto && (
        <div className={styles.montageContainer}>
          <div 
            key={activePhoto.src} /* key 변경을 통해 애니메이션을 매번 트리거 */
            className={styles.montageCard}
          >
            <div className={styles.montageImageWrapper}>
              <img
                src={photoUrl(activePhoto.src)}
                alt={activePhoto.alt}
                className={styles.montageImage}
                decoding="sync" /* 주마등 시 흐름이 깨지지 않도록 sync 디코딩 유도 */
              />
            </div>
            {activePhoto.caption && (
              <p className={styles.montageCaption}>{activePhoto.caption}</p>
            )}
          </div>
        </div>
      )}

      {/* Phase 2: 추억 벽 */}
      {phase === "wall" && (
        <>
          {title && <h2 className={styles.title}>{title}</h2>}

          <div className={styles.wall} role="list" aria-label="추억 벽 갤러리">
            {photos.map((photo, i) => {
              const angle = TILT_ANGLES[i % TILT_ANGLES.length];
              return (
                <button
                  key={photo.src}
                  type="button"
                  className={styles.photo}
                  onClick={(e) => handlePhotoClick(photo, e)}
                  style={{ transform: `rotate(${angle}deg)` }}
                  role="listitem"
                  aria-haspopup="dialog"
                  aria-label={`${photo.caption || photo.alt} - 자세히 보기`}
                >
                  <div className={styles.photoImageWrapper}>
                    <img
                      src={photoUrl(photo.src)}
                      alt={photo.alt}
                      className={styles.photoImage}
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                  {photo.caption && (
                    <span className={styles.photoCaption}>{photo.caption}</span>
                  )}
                </button>
              );
            })}
          </div>

          {onClose && (
            <div className={styles.footer}>
              <button 
                type="button" 
                className={styles.continue} 
                onClick={onClose}
                aria-label="추억 벽을 닫고 감사 인사 페이지로 이동"
              >
                계속
              </button>
            </div>
          )}
        </>
      )}

      {/* Phase 3: 확대 카드 모달 */}
      {selected && (
        <div 
          className={styles.cardBackdrop} 
          onClick={() => setSelected(null)}
          role="presentation"
        >
          <div
            ref={modalRef}
            className={styles.card}
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            onClick={(e) => e.stopPropagation()} /* 모달 내부 클릭 시 닫힘 방지 */
          >
            <div className={styles.cardImageWrapper}>
              <img 
                src={photoUrl(selected.src)} 
                alt={selected.alt} 
                className={styles.cardImage}
              />
            </div>
            
            <div className={styles.cardMeta}>
              {selected.date && (
                <span className={styles.cardDate} aria-label="촬영 일자">
                  {selected.date}
                </span>
              )}
              {selected.caption && (
                <h3 id="modal-title" className={styles.cardTitle}>
                  {selected.caption}
                </h3>
              )}
              {selected.record && (
                <p className={styles.cardRecord} aria-label="추억 메모">
                  {selected.record}
                </p>
              )}
            </div>

            <button 
              type="button" 
              className={styles.close} 
              onClick={() => setSelected(null)}
              aria-label="확대 보기 닫기"
            >
              닫기
            </button>
          </div>
        </div>
      )}
    </div>,
    document.body,
  );
}
