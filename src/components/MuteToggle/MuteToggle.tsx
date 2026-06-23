import type { BgmController } from "@/hooks/useBGM";
import styles from "./MuteToggle.module.css";

interface MuteToggleProps {
  bgm: BgmController;
}

/**
 * 음소거 토글 버튼 — fixed 위치, 공공장소 배려.
 * BGM이 준비되기 전(ready=false)엔 렌더하지 않음.
 */
export function MuteToggle({ bgm }: MuteToggleProps) {
  if (!bgm.ready) return null;

  return (
    <button
      type="button"
      className={styles.btn}
      onClick={bgm.toggleMute}
      aria-label={bgm.muted ? "배경음악 켜기" : "배경음악 끄기"}
      title={bgm.muted ? "배경음악 켜기" : "배경음악 끄기"}
    >
      {bgm.muted ? "🔇" : "🔊"}
    </button>
  );
}
