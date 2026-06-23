import { useEffect } from "react";

/**
 * 카톡 인앱브라우저 가변 툴바 대응.
 * 실제 보이는 높이를 --vh 에 기록 → CSS 에서 calc(var(--vh) * 100) 사용.
 * (100vh 가 툴바에 가려져 버튼이 안 눌리는 문제 방지)
 * 공통 토대 — App 최상단에서 1회 호출.
 */
export function useViewportHeight(): void {
  useEffect(() => {
    const set = () => {
      document.documentElement.style.setProperty(
        "--vh",
        `${window.innerHeight * 0.01}px`,
      );
    };
    set();
    window.addEventListener("resize", set);
    window.addEventListener("orientationchange", set);
    return () => {
      window.removeEventListener("resize", set);
      window.removeEventListener("orientationchange", set);
    };
  }, []);
}
