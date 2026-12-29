import { useEffect, useRef } from "react";

const THEMES = {
  dark: {
    blend: "lighter",
    sunCore: "rgba(255, 244, 214, 0.98)",
    sunGlow: "rgba(255, 184, 92, 0.35)",
    sunHoverCore: "rgba(186, 248, 255, 0.98)",
    sunHoverGlow: "rgba(56, 189, 248, 0.35)",
    orbitStroke: "rgba(226, 232, 240, 0.14)",
    lightness: "68%",
    alpha: 0.85,
    planets: [
      { r: 10, size: 2.2, speed: 0.055, hue: 38, ring: false },
      { r: 16, size: 3.1, speed: -0.036, hue: 272, ring: false },
      { r: 23, size: 3.4, speed: 0.025, hue: 198, ring: true },
      { r: 30, size: 2.6, speed: -0.017, hue: 326, ring: false },
    ],
  },
  light: {
    blend: "source-over",
    sunCore: "rgba(180, 83, 9, 0.95)",
    sunGlow: "rgba(217, 119, 6, 0.2)",
    sunHoverCore: "rgba(14, 116, 144, 0.95)",
    sunHoverGlow: "rgba(2, 132, 199, 0.2)",
    orbitStroke: "rgba(30, 41, 59, 0.14)",
    lightness: "46%",
    alpha: 0.78,
    planets: [
      { r: 10, size: 2.2, speed: 0.055, hue: 32, ring: false },
      { r: 16, size: 3.1, speed: -0.036, hue: 262, ring: false },
      { r: 23, size: 3.4, speed: 0.025, hue: 196, ring: true },
      { r: 30, size: 2.6, speed: -0.017, hue: 320, ring: false },
    ],
  },
};

function getThemeMode() {
  const root = document.documentElement;
  const attr = root.getAttribute("data-theme");
  if (attr === "light" || attr === "dark") return attr;
  if (root.classList.contains("dark")) return "dark";
  if (root.classList.contains("light")) return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

export default function SolarSystemCursor({ scaleFactor = 1 }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const isTouch = window.matchMedia("(pointer: coarse)").matches;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (isTouch || reducedMotion) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const pointer = {
      x: width / 2,
      y: height / 2,
      vx: 0,
      vy: 0,
      visible: false,
    };
    const center = { x: width / 2, y: height / 2 };

    let hoverMix = 0;
    let clickPulse = 0;
    let isHovering = false;
    let rafId = 0;

    const angles = [0.4, 1.9, 3.5, 5.1];
    const trails = angles.map(() => []);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onMove = (e) => {
      pointer.vx = e.clientX - pointer.x;
      pointer.vy = e.clientY - pointer.y;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.visible = true;
      const el = e.target instanceof Element ? e.target : null;
      isHovering = Boolean(
        el?.closest("a, button, input, textarea, select, [role='button']"),
      );
    };

    const onDown = () => {
      clickPulse = 1;
    };

    const onLeave = () => {
      pointer.visible = false;
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerleave", onLeave);

    const tiltY = 0.56; // Perspective foreshortening
    const tiltZ = -0.28; // Slight orbital tilt

    const animate = () => {
      ctx.clearRect(0, 0, width, height);

      if (pointer.visible) {
        const theme = THEMES[getThemeMode()];
        const speed = Math.min(Math.hypot(pointer.vx, pointer.vy), 40);
        pointer.vx *= 0.82;
        pointer.vy *= 0.82;

        hoverMix += ((isHovering ? 1 : 0) - hoverMix) * 0.14;
        clickPulse *= 0.86;

        center.x += (pointer.x - center.x) * 0.24;
        center.y += (pointer.y - center.y) * 0.24;

        const expand =
          (1 + hoverMix * 0.28 + clickPulse * 0.35 + speed * 0.004) *
          scaleFactor;

        // Sun glow + core
        const sunRadius =
          (4.2 + hoverMix * 1.1 + clickPulse * 1.6) * scaleFactor;
        const glowGrad = ctx.createRadialGradient(
          center.x,
          center.y,
          0.5,
          center.x,
          center.y,
          sunRadius * 3.4,
        );
        glowGrad.addColorStop(
          0,
          hoverMix > 0.5 ? theme.sunHoverGlow : theme.sunGlow,
        );
        glowGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = glowGrad;
        ctx.beginPath();
        ctx.arc(center.x, center.y, sunRadius * 3.4, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = hoverMix > 0.5 ? theme.sunHoverCore : theme.sunCore;
        ctx.beginPath();
        ctx.arc(center.x, center.y, sunRadius, 0, Math.PI * 2);
        ctx.fill();

        // Click shockwave ring
        if (clickPulse > 0.04) {
          ctx.strokeStyle = `hsla(${hoverMix > 0.5 ? 195 : 42}, 90%, ${theme.lightness}, ${clickPulse * 0.55})`;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.ellipse(
            center.x,
            center.y,
            (14 + (1 - clickPulse) * 34) * scaleFactor,
            (14 + (1 - clickPulse) * 34) * tiltY * scaleFactor,
            tiltZ,
            0,
            Math.PI * 2,
          );
          ctx.stroke();
        }

        ctx.save();
        ctx.globalCompositeOperation = theme.blend;

        theme.planets.forEach((planet, idx) => {
          const rx = planet.r * expand;
          const ry = rx * tiltY;

          // Faint orbit track
          ctx.strokeStyle = theme.orbitStroke;
          ctx.lineWidth = 0.85;
          ctx.beginPath();
          ctx.ellipse(center.x, center.y, rx, ry, tiltZ, 0, Math.PI * 2);
          ctx.stroke();

          angles[idx] += planet.speed * (1 + hoverMix * 0.45 + speed * 0.015);
          const a = angles[idx];

          const lx = Math.cos(a) * rx;
          const ly = Math.sin(a) * ry;
          const cosZ = Math.cos(tiltZ);
          const sinZ = Math.sin(tiltZ);
          const px = center.x + lx * cosZ - ly * sinZ;
          const py = center.y + lx * sinZ + ly * cosZ;

          // Motion trail
          const trail = trails[idx];
          trail.push({ x: px, y: py });
          if (trail.length > 9) trail.shift();

          for (let t = 0; t < trail.length; t++) {
            const pt = trail[t];
            const ratio = (t + 1) / trail.length;
            const hue = hoverMix > 0.5 ? 186 + idx * 14 : planet.hue;
            ctx.fillStyle = `hsla(${hue}, 88%, ${theme.lightness}, ${ratio * 0.28})`;
            ctx.beginPath();
            ctx.arc(
              pt.x,
              pt.y,
              Math.max(0.7, planet.size * 0.45 * ratio),
              0,
              Math.PI * 2,
            );
            ctx.fill();
          }

          // Depth cue (front half slightly larger/brighter)
          const depth = 0.78 + 0.28 * ((Math.sin(a) + 1) * 0.5);
          const hue = hoverMix > 0.5 ? 186 + idx * 14 : planet.hue;

          if (planet.ring) {
            ctx.strokeStyle = `hsla(${hue}, 85%, ${theme.lightness}, ${theme.alpha * 0.65})`;
            ctx.lineWidth = 0.9;
            ctx.beginPath();
            ctx.ellipse(
              px,
              py,
              planet.size * 2.1,
              planet.size * 0.65,
              tiltZ + 0.4,
              0,
              Math.PI * 2,
            );
            ctx.stroke();
          }

          ctx.fillStyle = `hsla(${hue}, 90%, ${theme.lightness}, ${theme.alpha})`;
          ctx.beginPath();
          ctx.arc(px, py, planet.size * depth, 0, Math.PI * 2);
          ctx.fill();
        });

        ctx.restore();
      }

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerleave", onLeave);
    };
  }, [scaleFactor]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        width: "100vw",
        height: "100vh",
        pointerEvents: "none",
        zIndex: 9999,
      }}
    />
  );
}
