import { Children, isValidElement } from "react";
import type { ReactNode } from "react";
import { usePager } from "@/hooks/usePager";
import { InPagerContext } from "./pager-context";
import styles from "./Pager.module.css";

interface PagerProps {
  children: ReactNode;
}

/**
 * 풀페이지 페이저 — 한 화면씩 크로스페이드 전환.
 * 각 자식(섹션)을 전체화면 레이어로 쌓고, 활성 레이어만 opacity 1.
 * 입력 처리는 usePager. 우측 도트로도 이동 가능(접근성).
 */
export function Pager({ children }: PagerProps) {
  const pages = Children.toArray(children).filter(isValidElement);
  const { containerRef, index, go } = usePager(pages.length);

  return (
    <InPagerContext.Provider value={true}>
      <div className={styles.pager} ref={containerRef}>
        {pages.map((page, i) => (
          <div
            key={i}
            data-page
            className={`${styles.page} ${i === index ? styles.active : ""}`}
            aria-hidden={i !== index}
          >
            {page}
          </div>
        ))}

        <nav className={styles.dots} aria-label="화면 이동">
          {pages.map((_, i) => (
            <button
              key={i}
              type="button"
              className={`${styles.dot} ${i === index ? styles.dotActive : ""}`}
              aria-label={`${i + 1}번째 화면으로 이동`}
              aria-current={i === index}
              onClick={() => go(i)}
            />
          ))}
        </nav>
      </div>
    </InPagerContext.Provider>
  );
}
