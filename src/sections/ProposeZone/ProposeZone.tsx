// OWNER: 개발1팀 ⭐ (결정적 순간 — 편지 + 도망가는 No + Yes 폭죽 + 품질/접근성)
import { useCallback, useState } from "react";
import { Section } from "@/components/Section/Section";
import { Fireworks } from "@/components/Fireworks/Fireworks";
import { MemoryMontage } from "@/components/MemoryMontage/MemoryMontage";
import { content } from "@/content/content";
import { galleryPhotos } from "@/content/photos";
import { useRunawayButton } from "@/hooks/useRunawayButton";
import styles from "./ProposeZone.module.css";

export function ProposeZone() {
  const { propose } = content;

  // accepted: Yes 누름 여부 (MemoryMontage active 제어)
  const [accepted, setAccepted] = useState(false);
  // montageClosed: 주마등 오버레이 닫힘 → afterYes 표시 트리거
  const [montageClosed, setMontageClosed] = useState(false);
  const [fireworks, setFireworks] = useState(false);
  const { ref: noRef, style: noStyle, reduced } = useRunawayButton<HTMLButtonElement>();

  const handleYes = useCallback(() => {
    setAccepted(true);
    setFireworks(true);
  }, []);

  const handleFireworksDone = useCallback(() => setFireworks(false), []);

  // 주마등 "계속" → 오버레이 닫고 afterYes 메시지 표시
  const handleMontageClose = useCallback(() => {
    setMontageClosed(true);
  }, []);

  // reduced-motion 환경에서 No 클릭 → 상단 스크롤로 재독 유도
  const handleNo = useCallback(() => {
    if (reduced) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    // 일반: 버튼이 이미 도망침 — click은 빗나가므로 여기까지 오지 않음
  }, [reduced]);

  return (
    <>
      <Fireworks active={fireworks} onDone={handleFireworksDone} />

      {/* Yes 이후 전체화면 주마등 — active=false 이면 null 반환 (MemoryMontage 내부) */}
      <MemoryMontage
        active={accepted && !montageClosed}
        photos={galleryPhotos}
        title={content.gallery.heading}
        onClose={handleMontageClose}
      />

      <Section id="propose" full className={styles.root}>
        {/* 프로포즈 편지 — 항상 표시 */}
        <div className={styles.letter} role="article" aria-label="프로포즈 편지">
          {propose.letter.map((para, i) => (
            <p
              key={i}
              className={styles.para}
              style={{ "--i": i } as React.CSSProperties}
            >
              {para}
            </p>
          ))}
        </div>

        {/* Yes/No CTA — 아직 답하지 않았을 때만 */}
        {!accepted && (
          <div className={styles.cta}>
            <p className={styles.question}>{propose.question}</p>

            <div
              className={styles.buttons}
              role="group"
              aria-label="답변 선택"
            >
              <button
                type="button"
                className={styles.yes}
                onClick={handleYes}
              >
                {propose.yesLabel}
              </button>

              <button
                type="button"
                ref={noRef}
                style={noStyle}
                className={styles.no}
                onClick={handleNo}
                aria-label={
                  reduced
                    ? `${propose.noLabel} (처음으로 돌아가 다시 읽어보기)`
                    : propose.noLabel
                }
              >
                {propose.noLabel}
              </button>
            </div>

            {/* prefers-reduced-motion: 도망 대신 텍스트 안내 */}
            {reduced && (
              <p className={styles.hint}>
                처음부터 다시 읽어볼래요? 💌
              </p>
            )}
          </div>
        )}

        {/* afterYes — 주마등 오버레이 닫힌 후 표시 */}
        {accepted && montageClosed && (
          <p className={styles.after} role="status" aria-live="polite">
            {propose.afterYes}
          </p>
        )}
      </Section>
    </>
  );
}
