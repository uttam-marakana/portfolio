import { useContext, useEffect, useRef, useState } from "react";
import { ThemeContext } from "../context/theme-context";

const MAX_SMOKE_PUFFS = 110;
const SMOKE_LIFETIME_MS = 1250;

const DARK_SMOKE_PALETTE = [
  { core: "184, 140, 228", mid: "142, 92, 194" },
  { core: "248, 148, 104", mid: "198, 96, 56" },
  { core: "136, 212, 206", mid: "78, 158, 154" },
];

const LIGHT_SMOKE_PALETTE = [
  { core: "168, 72, 38", mid: "138, 56, 28" },
  { core: "42, 98, 108", mid: "30, 74, 82" },
  { core: "118, 76, 152", mid: "92, 56, 122" },
];

export default function CustomCursor() {
  const { theme } = useContext(ThemeContext);
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [cursorMode, setCursorMode] = useState("default");

  const canvasRef = useRef(null);
  const ringRef = useRef(null);
  const pointer = useRef({ x: -100, y: -100, hasMoved: false });
  const ringPos = useRef({ x: -100, y: -100 });
  const puffs = useRef([]);
  const rafId = useRef(0);
  const isDarkRef = useRef(theme === "dark");
  const toneStepRef = useRef(0);

  useEffect(() => {
    isDarkRef.current = theme === "dark";
  }, [theme]);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return undefined;

    const finePointerQuery = window.matchMedia(
      "(hover: hover) and (pointer: fine)",
    );
    const reducedMotionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );

    const updateEnabled = () => {
      setEnabled(finePointerQuery.matches && !reducedMotionQuery.matches);
    };

    updateEnabled();
    finePointerQuery.addEventListener?.("change", updateEnabled);
    reducedMotionQuery.addEventListener?.("change", updateEnabled);

    return () => {
      finePointerQuery.removeEventListener?.("change", updateEnabled);
      reducedMotionQuery.removeEventListener?.("change", updateEnabled);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return undefined;

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");

    const resizeCanvas = () => {
      if (!canvas || !ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    const drawPureSmoke = (now) => {
      if (!ctx || !canvas) return;

      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      puffs.current = puffs.current.filter(
        (p) => now - p.born < SMOKE_LIFETIME_MS,
      );

      if (puffs.current.length === 0) return;

      const dark = isDarkRef.current;
      const palette = dark ? DARK_SMOKE_PALETTE : LIGHT_SMOKE_PALETTE;

      ctx.save();
      ctx.globalCompositeOperation = dark ? "screen" : "source-over";

      for (let i = 0; i < puffs.current.length; i += 1) {
        const p = puffs.current[i];
        const age = (now - p.born) / SMOKE_LIFETIME_MS;
        const life = 1 - age;

        // Swirl curl + gentle upward smoke drift
        const cos = Math.cos(p.spin);
        const sin = Math.sin(p.spin);
        const nextVx = p.vx * cos - p.vy * sin;
        const nextVy = p.vx * sin + p.vy * cos;
        p.vx = nextVx * 0.965;
        p.vy = nextVy * 0.965;

        const turbulence = Math.sin(p.phase + age * 4.5) * 0.35;
        p.x += p.vx + turbulence;
        p.y += p.vy - 0.18;

        const fadeIn = Math.min(1, age * 5);
        const alpha = fadeIn * life * life * (dark ? 0.12 : 0.08);
        if (alpha <= 0.002) continue;

        const tone = palette[p.toneIndex % palette.length];
        const radius = p.baseRadius + age * p.expand;

        // Pure soft multi-stop radial smoke cloud (no hard edges or strokes)
        const gradient = ctx.createRadialGradient(
          p.x,
          p.y,
          0,
          p.x,
          p.y,
          radius,
        );
        gradient.addColorStop(0, `rgba(${tone.core}, ${alpha.toFixed(3)})`);
        gradient.addColorStop(
          0.35,
          `rgba(${tone.mid}, ${(alpha * 0.62).toFixed(3)})`,
        );
        gradient.addColorStop(
          0.7,
          `rgba(${tone.mid}, ${(alpha * 0.18).toFixed(3)})`,
        );
        gradient.addColorStop(1, `rgba(${tone.mid}, 0)`);

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    };

    const animate = (now) => {
      ringPos.current.x += (pointer.current.x - ringPos.current.x) * 0.22;
      ringPos.current.y += (pointer.current.y - ringPos.current.y) * 0.22;

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringPos.current.x}px, ${ringPos.current.y}px, 0) translate(-50%, -50%)`;
      }

      drawPureSmoke(now);
      rafId.current = window.requestAnimationFrame(animate);
    };

    const spawnSmokePuff = (x, y, dx, dy, now) => {
      const speed = Math.hypot(dx, dy);
      const baseAngle = Math.atan2(dy, dx) + (Math.random() - 0.5) * 1.1;
      const initialSpeed = Math.min(3.4, Math.max(0.5, speed * 0.11));
      const spinDirection = Math.random() > 0.5 ? 1 : -1;

      toneStepRef.current = (toneStepRef.current + 1) % 360;
      const toneIndex = Math.floor(toneStepRef.current / 30);

      puffs.current.push({
        x: x + (Math.random() - 0.5) * 6,
        y: y + (Math.random() - 0.5) * 6,
        vx: Math.cos(baseAngle) * initialSpeed,
        vy: Math.sin(baseAngle) * initialSpeed,
        spin: spinDirection * (0.03 + Math.random() * 0.035),
        baseRadius: 18 + Math.random() * 14,
        expand: 62 + Math.random() * 38,
        phase: Math.random() * Math.PI * 2,
        toneIndex,
        born: now,
      });

      if (puffs.current.length > MAX_SMOKE_PUFFS) {
        puffs.current.shift();
      }
    };

    const handleMouseMove = (event) => {
      const now = performance.now();
      const prevX = pointer.current.x;
      const prevY = pointer.current.y;
      const dx = pointer.current.hasMoved ? event.clientX - prevX : 0;
      const dy = pointer.current.hasMoved ? event.clientY - prevY : 0;

      pointer.current.x = event.clientX;
      pointer.current.y = event.clientY;
      pointer.current.hasMoved = true;
      setVisible(true);

      const dist = Math.hypot(dx, dy);
      const steps = Math.min(6, Math.max(1, Math.floor(dist / 8)));
      for (let i = 1; i <= steps; i += 1) {
        const t = i / steps;
        spawnSmokePuff(prevX + dx * t, prevY + dy * t, dx, dy, now);
      }

      const target = event.target instanceof Element ? event.target : null;
      if (target?.closest('[data-cursor="view"]')) {
        setCursorMode("view");
      } else if (
        target?.closest('a, button, [role="button"], input, select, textarea')
      ) {
        setCursorMode("interactive");
      } else {
        setCursorMode("default");
      }
    };

    const handleMouseLeave = () => setVisible(false);
    const handleMouseEnter = () => setVisible(true);

    rafId.current = window.requestAnimationFrame(animate);
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    document.addEventListener("mouseleave", handleMouseLeave);
    document.addEventListener("mouseenter", handleMouseEnter);

    return () => {
      window.cancelAnimationFrame(rafId.current);
      window.removeEventListener("resize", resizeCanvas);
      window.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseleave", handleMouseLeave);
      document.removeEventListener("mouseenter", handleMouseEnter);
    };
  }, [enabled]);

  if (!enabled) return null;

  const isView = cursorMode === "view";
  const isInteractive = cursorMode === "interactive";

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-40 transition-opacity duration-300 ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 block"
      />

      <div
        ref={ringRef}
        className={`fixed left-0 top-0 flex items-center justify-center rounded-full border transition-[width,height,background-color,border-color,opacity] duration-200 ease-out ${
          isView
            ? "h-14 w-14 border-(--brand-1) bg-(--brand-1) text-(--button-text) opacity-100"
            : isInteractive
              ? "h-9 w-9 border-(--brand-1)/70 bg-(--brand-1)/10 opacity-90"
              : "h-4 w-4 border-(--text-1)/25 bg-transparent opacity-60"
        }`}
      >
        {isView && (
          <span className="text-[0.62rem] font-semibold uppercase tracking-[0.14em]">
            View
          </span>
        )}
      </div>
    </div>
  );
}
