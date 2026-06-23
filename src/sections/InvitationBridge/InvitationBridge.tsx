// OWNER: 개발2팀 (반전 카피·구성)
import { Section } from "@/components/Section/Section";
import { content } from "@/content/content";
import styles from "./InvitationBridge.module.css";

export function InvitationBridge() {
  const { invitation } = content;

  return (
    <Section id="invitation" full className={styles.root}>
      <p className={styles.eyebrow}>{invitation.eyebrow}</p>
      <h2 className={styles.headline}>{invitation.headline}</h2>
      <p className={styles.sub}>{invitation.sub}</p>
    </Section>
  );
}
