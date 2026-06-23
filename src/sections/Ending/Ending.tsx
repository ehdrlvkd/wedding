// OWNER: 개발2팀 (여운 카피)
import { Section } from "@/components/Section/Section";
import { content } from "@/content/content";
import styles from "./Ending.module.css";

export function Ending() {
  const { ending } = content;

  return (
    <Section id="ending" full className={styles.root}>
      <p className={styles.message}>{ending.message}</p>
    </Section>
  );
}
