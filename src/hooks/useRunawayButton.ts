import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";

// 모듈 로드 시점에 1회 읽기 (페이지 수명 동안 불변)
const isReduced =
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// 버튼 자연 위치에서의 transform offset 후보 (px)
// 모바일 ~375px 기준. 손가락이 따라오지 못할 거리 확보.
const ESCAPES: { x: number; y: number }[] = [
  { x: 115, y: -60 },
  { x: -115, y: -60 },
  { x: 105, y: 70 },
  { x: -105, y: 70 },
  { x: 135, y: 8 },
  { x: -135, y: 8 },
  { x: 60, y: -105 },
  { x: -60, y: -105 },
];

export interface RunawayResult<T extends HTMLElement> {
  ref: React.RefObject<T>;
  style: CSSProperties;
  /** prefers-reduced-motion 일 때 true — 이동 대신 안내 메시지로 대체 */
  reduced: boolean;
}

export function useRunawayButton<
  T extends HTMLElement = HTMLButtonElement,
>(): RunawayResult<T> {
  const ref = useRef<T>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const lastIdxRef = useRef(-1);

  const dodge = useCallback(() => {
    if (isReduced) return;
    let idx: number;
    do {
      idx = Math.floor(Math.random() * ESCAPES.length);
    } while (idx === lastIdxRef.current && ESCAPES.length > 1);
    lastIdxRef.current = idx;
    setPos(ESCAPES[idx]);
  }, []);

  // 모바일: touchstart 순간 점프 → 탭 좌표가 빗나가게
  useEffect(() => {
    if (isReduced) return;
    const el = ref.current;
    if (!el) return;
    el.addEventListener("touchstart", dodge, { passive: true });
    return () => el.removeEventListener("touchstart", dodge);
  }, [dodge]);

  // 데스크톱: 포인터가 80px 이내로 접근하면 도망
  useEffect(() => {
    if (isReduced) return;
    const onMove = (e: PointerEvent) => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const dist = Math.hypot(
        e.clientX - (r.left + r.width / 2),
        e.clientY - (r.top + r.height / 2),
      );
      if (dist < 80) dodge();
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [dodge]);

  return {
    ref,
    style: {
      transform: `translate(${pos.x}px, ${pos.y}px)`,
      transition: isReduced
        ? "none"
        : "transform 0.22s cubic-bezier(0.34, 1.56, 0.64, 1)",
      willChange: "transform",
    },
    reduced: isReduced,
  };
}
