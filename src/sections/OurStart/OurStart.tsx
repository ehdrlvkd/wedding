// OWNER: 개발2팀 (스토리·카피)
import { Section } from "@/components/Section/Section";
import { content } from "@/content/content";
import styles from "./OurStart.module.css";

export function OurStart() {
  const { ourStart } = content;

  return (
    <Section id="our-start">
      <p className={styles.label}>우리의 시작</p>
      <p className={styles.date}>{ourStart.date}</p>
      <p className={styles.place}>{ourStart.place}</p>
      <p className={styles.story}>{ourStart.story}</p>
    </Section>
  );
}
