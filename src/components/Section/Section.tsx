import type { PropsWithChildren } from "react";
import styles from "./Section.module.css";

interface SectionProps {
  id?: string;
  /** 화면 꽉 채움(오프닝/결정적 순간 등) — --vh 기준 100% 높이 */
  full?: boolean;
  className?: string;
}

/**
 * 모든 섹션의 공통 셸 (CONTRACT): 일관된 좌우 패딩 / 최대폭 / 세로 리듬.
 * 페이드 전환은 Pager 가 담당하므로 여기선 레이아웃만.
 */
export function Section({
  id,
  full = false,
  className,
  children,
}: PropsWithChildren<SectionProps>) {
  const cls = [styles.section, full ? styles.full : "", className ?? ""]
    .filter(Boolean)
    .join(" ");

  return (
    <section id={id} className={cls}>
      <div className={styles.inner}>{children}</div>
    </section>
  );
}
