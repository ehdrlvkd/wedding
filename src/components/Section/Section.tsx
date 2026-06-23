import type { PropsWithChildren } from "react";
import { useContext } from "react";
import { useReveal } from "@/hooks/useReveal";
import { InPagerContext } from "@/components/Pager/pager-context";
import styles from "./Section.module.css";

interface SectionProps {
  id?: string;
  /** 화면 꽉 채움(오프닝/결정적 순간 등) — --vh 기준 100% 높이 */
  full?: boolean;
  className?: string;
}

/**
 * 모든 섹션의 공통 셸 (CONTRACT).
 * - 스크롤 등장(reveal)
 * - 일관된 좌우 패딩 / 최대폭(--maxw) / 세로 리듬
 * 각 섹션은 이 안에 내용만 채웁니다. 바깥 레이아웃은 건드리지 마세요.
 */
export function Section({
  id,
  full = false,
  className,
  children,
}: PropsWithChildren<SectionProps>) {
  const inPager = useContext(InPagerContext);
  const { ref, revealed } = useReveal<HTMLElement>();
  // 페이저 안에서는 Pager 가 페이드 전환을 담당 → 항상 보이게(자체 reveal 비활성)
  const visible = inPager || revealed;
  const cls = [
    styles.section,
    full ? styles.full : "",
    visible ? styles.revealed : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <section id={id} ref={inPager ? undefined : ref} className={cls}>
      <div className={styles.inner}>{children}</div>
    </section>
  );
}
