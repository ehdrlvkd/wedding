import { useCallback, useEffect, useRef, useState } from "react";

const ANIM_MS = 650; // 전환 잠금 시간 (CSS opacity transition 보다 약간 길게)
const SWIPE_MIN = 50; // 터치 스와이프 최소 이동(px)
const WHEEL_MIN = 8; // 휠 델타 최소값

/**
 * 풀페이지 페이저. 한 번의 스크롤/스와이프/키 입력으로 한 화면씩 이동.
 * - 내부 스크롤이 가능한 섹션(긴 편지 등)은 가장자리에 닿았을 때만 페이지 전환.
 * - 키보드(↑↓/PageUp·Down/Home/End)·휠·터치 스와이프 지원.
 */
export function usePager(count: number) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const indexRef = useRef(0);
  const animatingRef = useRef(false);

  const go = useCallback(
    (to: number) => {
      const clamped = Math.max(0, Math.min(count - 1, to));
      if (clamped === indexRef.current) return;
      animatingRef.current = true;
      indexRef.current = clamped;
      setIndex(clamped);
      window.setTimeout(() => {
        animatingRef.current = false;
      }, ANIM_MS);
    },
    [count],
  );

  const next = useCallback(() => go(indexRef.current + 1), [go]);
  const prev = useCallback(() => go(indexRef.current - 1), [go]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const activePage = () =>
      container.querySelectorAll<HTMLElement>("[data-page]")[indexRef.current];

    const onWheel = (e: WheelEvent) => {
      const page = activePage();
      if (!page) return;
      const down = e.deltaY > 0;
      const atTop = page.scrollTop <= 1;
      const atBottom =
        page.scrollTop + page.clientHeight >= page.scrollHeight - 1;
      // 내부 스크롤 여지가 있으면 네이티브 스크롤에 양보
      if ((down && !atBottom) || (!down && !atTop)) return;
      e.preventDefault();
      if (animatingRef.current || Math.abs(e.deltaY) < WHEEL_MIN) return;
      if (down) next();
      else prev();
    };

    let startY = 0;
    let startScroll = 0;
    const onTouchStart = (e: TouchEvent) => {
      startY = e.touches[0].clientY;
      const page = activePage();
      startScroll = page ? page.scrollTop : 0;
    };
    const onTouchEnd = (e: TouchEvent) => {
      if (animatingRef.current) return;
      const page = activePage();
      if (!page) return;
      const dy = e.changedTouches[0].clientY - startY;
      if (Math.abs(dy) < SWIPE_MIN) return;
      const atTop = startScroll <= 1 && page.scrollTop <= 1;
      const atBottom =
        page.scrollTop + page.clientHeight >= page.scrollHeight - 1;
      if (dy < 0 && atBottom) next();
      else if (dy > 0 && atTop) prev();
    };

    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      // 버튼/입력에 포커스된 상태의 Space/Enter 는 그 요소에 양보
      if (
        e.key === " " &&
        target?.closest("button, a, input, textarea, select")
      ) {
        return;
      }
      if (animatingRef.current && e.key !== "Home" && e.key !== "End") return;
      switch (e.key) {
        case "ArrowDown":
        case "PageDown":
        case " ":
          e.preventDefault();
          next();
          break;
        case "ArrowUp":
        case "PageUp":
          e.preventDefault();
          prev();
          break;
        case "Home":
          e.preventDefault();
          go(0);
          break;
        case "End":
          e.preventDefault();
          go(count - 1);
          break;
      }
    };

    container.addEventListener("wheel", onWheel, { passive: false });
    container.addEventListener("touchstart", onTouchStart, { passive: true });
    container.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      container.removeEventListener("wheel", onWheel);
      container.removeEventListener("touchstart", onTouchStart);
      container.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("keydown", onKey);
    };
  }, [next, prev, go, count]);

  return { containerRef, index, go };
}
