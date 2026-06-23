import { useCallback, useEffect, useRef } from "react";
import styles from "./Fireworks.module.css";

// 토큰 팔레트에서 따온 웜 색상들
const COLORS = [
  "#C2674B", // accent (로즈브라운)
  "#E0962F", // stamp (오렌지)
  "#EFE4D6", // ground (베이지)
  "#F2B49A", // accent 밝은 버전
  "#F7D498", // stamp 밝은 버전
  "#D4896B", // accent 중간
];

const REDUCED =
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  color: string;
  r: number;
}

interface FireworksProps {
  active: boolean;
  onDone?: () => void;
}

export function Fireworks({ active, onDone }: FireworksProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef(0);
  const onDoneRef = useRef(onDone);

  useEffect(() => {
    onDoneRef.current = onDone;
  });

  const createBurst = useCallback(
    (ctx: CanvasRenderingContext2D, particles: Particle[], bx: number, by: number) => {
      const count = 50 + Math.floor(Math.random() * 25);
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
        const speed = 2.5 + Math.random() * 5.5;
        particles.push({
          x: bx, y: by,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 0.85 + Math.random() * 0.15,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          r: 2 + Math.random() * 3,
        });
      }
      // 중앙 스파크 (작은 흰 빛)
      for (let i = 0; i < 12; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1 + Math.random() * 3;
        particles.push({
          x: bx, y: by,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          color: "#fff8f0",
          r: 1.2,
        });
      }
      void ctx; // 컴파일러 경고 방지
    },
    [],
  );

  useEffect(() => {
    if (!active) return;

    if (REDUCED) {
      const t = window.setTimeout(() => onDoneRef.current?.(), 2500);
      return () => clearTimeout(t);
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = (canvas.width = window.innerWidth);
    const H = (canvas.height = window.innerHeight);

    const particles: Particle[] = [];
    const DURATION = 4200;
    const start = performance.now();

    // 즉시 3발
    createBurst(ctx, particles, W * 0.28, H * 0.28);
    createBurst(ctx, particles, W * 0.72, H * 0.22);
    createBurst(ctx, particles, W * 0.5, H * 0.38);

    // 지연 추가발
    const timers = [
      window.setTimeout(() => createBurst(ctx, particles, W * 0.18, H * 0.48), 450),
      window.setTimeout(() => createBurst(ctx, particles, W * 0.82, H * 0.32), 750),
      window.setTimeout(() => createBurst(ctx, particles, W * 0.5, H * 0.18), 1250),
      window.setTimeout(() => createBurst(ctx, particles, W * 0.38, H * 0.35), 1900),
      window.setTimeout(() => createBurst(ctx, particles, W * 0.62, H * 0.42), 2400),
    ];

    const animate = (now: number) => {
      ctx.clearRect(0, 0, W, H);

      for (const p of particles) {
        if (p.alpha <= 0) continue;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.1; // 중력
        p.vx *= 0.99; // 공기 저항
        p.alpha -= 0.011;

        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (now - start < DURATION) {
        rafRef.current = requestAnimationFrame(animate);
      } else {
        onDoneRef.current?.();
      }
    };

    rafRef.current = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafRef.current);
      timers.forEach(clearTimeout);
    };
  }, [active, createBurst]);

  if (!active) return null;

  if (REDUCED) {
    return (
      <div className={styles.reduced} role="status" aria-live="polite">
        <span aria-hidden="true">🎉</span>
        <span aria-hidden="true">❤️</span>
        <span aria-hidden="true">🎊</span>
      </div>
    );
  }

  return (
    <canvas
      ref={canvasRef}
      className={styles.canvas}
      aria-hidden="true"
    />
  );
}
