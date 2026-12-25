import { useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";

const EASE_EDITORIAL = [0.22, 1, 0.36, 1];

export function ScrollProgress() {
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  if (shouldReduceMotion) return null;

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left bg-(--brand-1)"
      style={{ scaleX }}
    />
  );
}

export function MaskReveal({
  children,
  delay = 0,
  className = "",
  as = "div",
}) {
  const shouldReduceMotion = useReducedMotion();
  const Component = motion[as] || motion.div;

  if (shouldReduceMotion) {
    return <div className={`w-full sm:w-auto ${className}`.trim()}>{children}</div>;
  }

  return (
    <div className={`overflow-hidden ${className}`.trim()}>
      <Component
        initial={{ y: "100%", opacity: 0 }}
        whileInView={{ y: "0%", opacity: 1 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.65, delay, ease: EASE_EDITORIAL }}
      >
        {children}
      </Component>
    </div>
  );
}

export function Reveal({
  children,
  delay = 0,
  y = 18,
  className = "",
}) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={`w-full sm:w-auto ${className}`.trim()}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.55, delay, ease: EASE_EDITORIAL }}
    >
      {children}
    </motion.div>
  );
}

export function HairlineRule({ className = "" }) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={`h-px w-full bg-(--line-soft) ${className}`.trim()} />;
  }

  return (
    <motion.div
      aria-hidden="true"
      className={`h-px w-full origin-left bg-(--line-soft) ${className}`.trim()}
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true, amount: 0.5 }}
      transition={{ duration: 0.75, ease: EASE_EDITORIAL }}
    />
  );
}

export function Magnetic({ children, strength = 0.22, className = "" }) {
  const shouldReduceMotion = useReducedMotion();
  const ref = useRef(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 260, damping: 20 });
  const springY = useSpring(y, { stiffness: 260, damping: 20 });

  if (shouldReduceMotion) {
    return <div className={`w-full sm:w-auto ${className}`.trim()}>{children}</div>;
  }

  const handleMouseMove = (event) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const offsetX = (event.clientX - (rect.left + rect.width / 2)) * strength;
    const offsetY = (event.clientY - (rect.top + rect.height / 2)) * strength;
    x.set(Math.max(-10, Math.min(10, offsetX)));
    y.set(Math.max(-10, Math.min(10, offsetY)));
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ x: springX, y: springY }}
      className={`inline-block w-full sm:w-auto ${className}`.trim()}
    >
      {children}
    </motion.div>
  );
}

export function InteractiveCard({ children, className = "" }) {
  const shouldReduceMotion = useReducedMotion();
  const ref = useRef(null);
  const [spot, setSpot] = useState({ x: 50, y: 50, active: false });
  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const springRx = useSpring(rotateX, { stiffness: 220, damping: 22 });
  const springRy = useSpring(rotateY, { stiffness: 220, damping: 22 });

  if (shouldReduceMotion) {
    return <div className={`w-full sm:w-auto ${className}`.trim()}>{children}</div>;
  }

  const handleMouseMove = (event) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = ((event.clientX - rect.left) / rect.width) * 100;
    const py = ((event.clientY - rect.top) / rect.height) * 100;
    setSpot({ x: px, y: py, active: true });
    rotateX.set(((py - 50) / 50) * -2.2);
    rotateY.set(((px - 50) / 50) * 2.2);
  };

  const handleMouseLeave = () => {
    setSpot((prev) => ({ ...prev, active: false }));
    rotateX.set(0);
    rotateY.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        rotateX: springRx,
        rotateY: springRy,
        transformPerspective: 900,
      }}
      className={`relative ${className}`.trim()}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-xl transition-opacity duration-300"
        style={{
          opacity: spot.active ? 1 : 0,
          background: `radial-gradient(320px circle at ${spot.x}% ${spot.y}%, rgba(184, 74, 36, 0.08), transparent 70%)`,
        }}
      />
      {children}
    </motion.div>
  );
}

export function ScrollParallax({ children, offset = 18, className = "" }) {
  const shouldReduceMotion = useReducedMotion();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [-offset, offset]);

  if (shouldReduceMotion) {
    return <div className={`w-full sm:w-auto ${className}`.trim()}>{children}</div>;
  }

  return (
    <div ref={ref} className={`overflow-hidden ${className}`.trim()}>
      <motion.div style={{ y }}>{children}</motion.div>
    </div>
  );
}
