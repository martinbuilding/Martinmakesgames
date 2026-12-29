import { useEffect, useRef } from 'react';

interface ConfettiCelebrationProps {
  triggerKey: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  vRot: number;
  shape: 'rect' | 'circle';
  life: number;
  maxLife: number;
}

const COLORS = [
  '#2F855A',
  '#48BB78',
  '#F6C453',
  '#EE6B4D',
  '#D96082',
  '#59B5D9',
  '#FFF1CC',
];

export function ConfettiCelebration({ triggerKey }: ConfettiCelebrationProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (triggerKey <= 0) return;
    if (typeof window === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const w = canvas.width;
    const h = canvas.height;
    const particles: Particle[] = [];

    // Left cannon, right cannon, and gentle top burst
    for (let i = 0; i < 120; i++) {
      const side = i < 45 ? 'left' : i < 90 ? 'right' : 'top';
      const x =
        side === 'left'
          ? w * 0.12 + Math.random() * 40
          : side === 'right'
            ? w * 0.88 - Math.random() * 40
            : w * (0.2 + Math.random() * 0.6);
      const y = side === 'top' ? -15 : h * 0.55;
      const vx =
        side === 'left'
          ? 3 + Math.random() * 7
          : side === 'right'
            ? -(3 + Math.random() * 7)
            : (Math.random() - 0.5) * 4;
      const vy =
        side === 'top'
          ? 2 + Math.random() * 4
          : -(7 + Math.random() * 9);

      particles.push({
        x,
        y,
        vx,
        vy,
        size: 6 + Math.random() * 6,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.28,
        shape: Math.random() > 0.35 ? 'rect' : 'circle',
        life: 0,
        maxLife: 130 + Math.random() * 70,
      });
    }

    let rafId = 0;
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;

      for (const p of particles) {
        p.life += 1;
        if (p.life > p.maxLife) continue;
        alive = true;

        p.vy += 0.22; // gentle gravity
        p.vx *= 0.99;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.vRot;

        const alpha = p.life > p.maxLife * 0.72
          ? Math.max(0, 1 - (p.life - p.maxLife * 0.72) / (p.maxLife * 0.28))
          : 1;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;

        if (p.shape === 'rect') {
          ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.6);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.38, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      if (alive) {
        rafId = window.requestAnimationFrame(animate);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [triggerKey]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-50"
    />
  );
}
