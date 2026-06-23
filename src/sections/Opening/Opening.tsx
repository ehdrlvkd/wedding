// OWNER: 개발2팀 (카피·구성) · 협업: 개발1팀 (오프닝 터치 → BGM unlock)
import { useRef } from "react";
import { Section } from "@/components/Section/Section";
import { content } from "@/content/content";
import styles from "./Opening.module.css";

interface OpeningProps {
  /** 첫 사용자 제스처 — BGM 자동재생 잠금해제 (메인 통합: useBGM().unlock) */
  onEnter?: () => void;
}

export function Opening({ onEnter }: OpeningProps) {
  const { opening, couple, meetDate } = content;
  const fired = useRef(false);

  const handleFirstTouch = () => {
    if (fired.current) return;
    fired.current = true;
    onEnter?.();
  };

  return (
    <Section id="opening" full className={styles.root}>
      <div onPointerDown={handleFirstTouch}>
        <p className={styles.stamp}>{meetDate}</p>
        <p className={styles.kicker}>{opening.kicker}</p>
        <h1 className={styles.title}>
          {opening.lines.map((line, i) => (
            <span key={i}>{line}</span>
          ))}
        </h1>
        <p className={styles.names}>
          {couple.from} &amp; {couple.to}
        </p>
        <p className={styles.cue}>아래로 천천히 날려봐요</p>
      </div>
    </Section>
  );
}
