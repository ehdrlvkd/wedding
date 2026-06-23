import { useCallback, useEffect, useRef, useState } from "react";

export interface BgmController {
  ready: boolean;
  muted: boolean;
  toggleMute: () => void;
  /** 오프닝 첫 사용자 제스처에서 호출 → iOS/Android 자동재생 잠금해제 */
  unlock: () => void;
}

export function useBGM(src?: string): BgmController {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [ready, setReady] = useState(false);
  const [muted, setMuted] = useState(false);
  const unlockedRef = useRef(false);

  useEffect(() => {
    if (!src) return;

    const audio = new Audio(src);
    audio.loop = true;
    audio.preload = "auto";
    audio.volume = 0.55;
    audioRef.current = audio;

    const markReady = () => setReady(true);
    audio.addEventListener("canplaythrough", markReady, { once: true });

    // 3초 안전장치: 로드 지연·네트워크 불량 시에도 unlock 허용
    const timeout = window.setTimeout(markReady, 3000);

    return () => {
      clearTimeout(timeout);
      audio.pause();
      audio.src = "";
      audioRef.current = null;
    };
  }, [src]);

  // mute 상태 동기화
  useEffect(() => {
    if (audioRef.current) audioRef.current.muted = muted;
  }, [muted]);

  const unlock = useCallback(() => {
    if (unlockedRef.current || !audioRef.current) return;
    unlockedRef.current = true;
    audioRef.current
      .play()
      .then(() => setReady(true))
      .catch(() => {
        // 재생 차단(정책/파일 없음) 시 no-op — 음악 없이도 페이지 동작
      });
  }, []);

  const toggleMute = useCallback(() => setMuted((m) => !m), []);

  return { ready, muted, toggleMute, unlock };
}
