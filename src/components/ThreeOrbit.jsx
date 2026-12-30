import { useContext, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { AnimatePresence, motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ThemeContext } from "../context/theme-context";
import { getProjectDetailsPath } from "../lib/site";

const modelModes = [
  { id: "architecture", label: "Core Geometry" },
  { id: "commerce", label: "Storefront Knot" },
  { id: "constellation", label: "Node Field" },
];

export default function ThreeOrbit({ projects = [] }) {
  const { theme } = useContext(ThemeContext);
  const mountRef = useRef(null);
  const [activeMode, setActiveMode] = useState("architecture");
  const [selectedProject, setSelectedProject] = useState(
    () => projects[0] ?? null,
  );
  const reducedMotionRef = useRef(false);
  const pointer = useRef({ x: 0, y: 0 });
  const baseZRef = useRef(5.4);
  const modeRef = useRef(activeMode);
  const isDarkRef = useRef(theme === "dark");

  useEffect(() => {
    modeRef.current = activeMode;
  }, [activeMode]);

  useEffect(() => {
    isDarkRef.current = theme === "dark";
  }, [theme]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;

    const reduceMotion = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    );
    reducedMotionRef.current = Boolean(reduceMotion?.matches);
    const handleMotionPreference = (event) => {
      reducedMotionRef.current = event.matches;
    };
    reduceMotion?.addEventListener?.("change", handleMotionPreference);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.set(0, 0, baseZRef.current);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      return undefined;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    mount.appendChild(renderer.domElement);

    const dark = theme === "dark";
    const primaryHex = dark ? 0xff8452 : 0xb84a24;
    const secondaryHex = dark ? 0x78d6d0 : 0x215d67;
    const neutralHex = dark ? 0xf3f1ec : 0x121212;

    // Group 1: Core Geometry (Icosahedron + Dual Orbital Rings)
    const archGroup = new THREE.Group();
    const icoGeo = new THREE.IcosahedronGeometry(1.32, 1);
    const icoMat = new THREE.MeshBasicMaterial({
      color: primaryHex,
      wireframe: true,
      transparent: true,
      opacity: dark ? 0.72 : 0.62,
    });
    const icoMesh = new THREE.Mesh(icoGeo, icoMat);
    archGroup.add(icoMesh);

    const innerGeo = new THREE.OctahedronGeometry(0.68, 0);
    const innerMat = new THREE.MeshBasicMaterial({
      color: secondaryHex,
      wireframe: true,
      transparent: true,
      opacity: 0.75,
    });
    const innerMesh = new THREE.Mesh(innerGeo, innerMat);
    archGroup.add(innerMesh);

    const ringGeo = new THREE.TorusGeometry(1.82, 0.015, 12, 96);
    const ringMat = new THREE.MeshBasicMaterial({
      color: neutralHex,
      transparent: true,
      opacity: 0.35,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = 1.05;
    archGroup.add(ringMesh);
    scene.add(archGroup);

    // Group 2: Double DNA Helix (Twin Strands + Base-Pair Rungs + Nodes)
    const dnaGroup = new THREE.Group();
    const pairCount = 22;
    const helixHeight = 3.2;
    const helixRadius = 0.78;
    const helixTurns = Math.PI * 3.2;

    const strandAPoints = [];
    const strandBPoints = [];
    const rungPositions = new Float32Array(pairCount * 6);

    const nodeGeo = new THREE.SphereGeometry(0.068, 12, 12);
    const nodeAMat = new THREE.MeshBasicMaterial({
      color: primaryHex,
      transparent: true,
      opacity: dark ? 0.92 : 0.85,
    });
    const nodeBMat = new THREE.MeshBasicMaterial({
      color: secondaryHex,
      transparent: true,
      opacity: dark ? 0.92 : 0.85,
    });

    for (let i = 0; i < pairCount; i += 1) {
      const t = i / (pairCount - 1);
      const y = (t - 0.5) * helixHeight;
      const angle = t * helixTurns;

      const xA = Math.cos(angle) * helixRadius;
      const zA = Math.sin(angle) * helixRadius;
      const xB = -xA;
      const zB = -zA;

      strandAPoints.push(new THREE.Vector3(xA, y, zA));
      strandBPoints.push(new THREE.Vector3(xB, y, zB));

      const offset = i * 6;
      rungPositions[offset] = xA;
      rungPositions[offset + 1] = y;
      rungPositions[offset + 2] = zA;
      rungPositions[offset + 3] = xB;
      rungPositions[offset + 4] = y;
      rungPositions[offset + 5] = zB;

      const nodeA = new THREE.Mesh(nodeGeo, nodeAMat);
      nodeA.position.set(xA, y, zA);
      dnaGroup.add(nodeA);

      const nodeB = new THREE.Mesh(nodeGeo, nodeBMat);
      nodeB.position.set(xB, y, zB);
      dnaGroup.add(nodeB);
    }

    const strandAGeo = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(strandAPoints),
      96,
      0.022,
      8,
      false,
    );
    const strandAMat = new THREE.MeshBasicMaterial({
      color: primaryHex,
      transparent: true,
      opacity: dark ? 0.72 : 0.62,
    });
    dnaGroup.add(new THREE.Mesh(strandAGeo, strandAMat));

    const strandBGeo = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(strandBPoints),
      96,
      0.022,
      8,
      false,
    );
    const strandBMat = new THREE.MeshBasicMaterial({
      color: secondaryHex,
      transparent: true,
      opacity: dark ? 0.72 : 0.62,
    });
    dnaGroup.add(new THREE.Mesh(strandBGeo, strandBMat));

    const rungGeo = new THREE.BufferGeometry();
    rungGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(rungPositions, 3),
    );
    const rungMat = new THREE.LineBasicMaterial({
      color: neutralHex,
      transparent: true,
      opacity: dark ? 0.42 : 0.36,
    });
    dnaGroup.add(new THREE.LineSegments(rungGeo, rungMat));

    dnaGroup.rotation.z = 0.28;
    dnaGroup.visible = modeRef.current === "commerce";
    scene.add(dnaGroup);

    // Group 3: Node Field (3D Spherical Particle Constellation)
    const particleCount = 180;
    const particlePositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i += 1) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / particleCount);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const r = 1.45 + (i % 3) * 0.22;
      particlePositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      particlePositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      particlePositions[i * 3 + 2] = r * Math.cos(phi);
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(particlePositions, 3),
    );
    const particleMat = new THREE.PointsMaterial({
      color: primaryHex,
      size: 0.06,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    const resize = () => {
      const { width, height } = mount.getBoundingClientRect();
      if (width === 0 || height === 0) return;

      const aspect = width / height;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height, false);
      camera.aspect = aspect;

      const nextBaseZ = aspect < 1.05 ? Math.min(5.4 / aspect, 10.5) : 5.4;
      baseZRef.current = nextBaseZ;
      camera.position.z = nextBaseZ;
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();
    };
    resize();

    const observer = new ResizeObserver(resize);
    observer.observe(mount);

    const handlePointerMove = (event) => {
      const bounds = mount.getBoundingClientRect();
      pointer.current = {
        x:
          ((event.clientX - bounds.left) / Math.max(bounds.width, 1) - 0.5) *
          1.4,
        y:
          ((event.clientY - bounds.top) / Math.max(bounds.height, 1) - 0.5) *
          1.1,
      };
    };
    const handlePointerLeave = () => {
      pointer.current = { x: 0, y: 0 };
    };

    mount.addEventListener("pointermove", handlePointerMove);
    mount.addEventListener("pointerleave", handlePointerLeave);

    let frame;
    const animate = () => {
      const currentMode = modeRef.current;
      archGroup.visible = currentMode === "architecture";
      dnaGroup.visible = currentMode === "commerce";
      particles.visible =
        currentMode === "constellation" || currentMode === "architecture";

      if (!reducedMotionRef.current) {
        const targetX = pointer.current.x;
        const targetY = pointer.current.y;

        archGroup.rotation.y += 0.005;
        archGroup.rotation.x += (targetY * 0.4 - archGroup.rotation.x) * 0.04;
        innerMesh.rotation.y -= 0.01;
        ringMesh.rotation.z += 0.004;

        dnaGroup.rotation.y += 0.008;
        dnaGroup.rotation.x += (targetY * 0.35 - dnaGroup.rotation.x) * 0.04;

        particles.rotation.y +=
          currentMode === "constellation" ? 0.004 : -0.0012;
        particles.rotation.x += (targetY * 0.3 - particles.rotation.x) * 0.03;

        camera.position.x += (targetX * 0.45 - camera.position.x) * 0.04;
        camera.position.y += (-targetY * 0.35 - camera.position.y) * 0.04;
        camera.position.z += (baseZRef.current - camera.position.z) * 0.08;
        camera.lookAt(0, 0, 0);
      } else {
        camera.position.set(0, 0, baseZRef.current);
        camera.lookAt(0, 0, 0);
      }

      renderer.render(scene, camera);
      frame = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      reduceMotion?.removeEventListener?.("change", handleMotionPreference);
      mount.removeEventListener("pointermove", handlePointerMove);
      mount.removeEventListener("pointerleave", handlePointerLeave);
      icoGeo.dispose();
      icoMat.dispose();
      innerGeo.dispose();
      innerMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      strandAGeo.dispose();
      strandAMat.dispose();
      strandBGeo.dispose();
      strandBMat.dispose();
      rungGeo.dispose();
      rungMat.dispose();
      nodeGeo.dispose();
      nodeAMat.dispose();
      nodeBMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [theme]);

  const featuredNodes = projects.slice(0, 4);

  return (
    <div className="grid min-w-0 gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
      <div className="min-w-0 space-y-4">
        <div className="flex flex-wrap gap-2">
          {modelModes.map((mode) => {
            const isActive = activeMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => setActiveMode(mode.id)}
                className={`relative cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors sm:px-4 ${
                  isActive
                    ? "text-(--surface-0)"
                    : "border border-(--line-soft) text-(--text-2) hover:text-(--text-1)"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="three-mode-pill"
                    transition={{ type: "spring", stiffness: 320, damping: 28 }}
                    className="absolute inset-0 -z-10 rounded-full bg-(--text-1)"
                  />
                )}
                {mode.label}
              </button>
            );
          })}
        </div>

        <div className="relative h-64 w-full overflow-hidden rounded-2xl border border-(--line-soft) bg-(--surface-1) sm:h-80 lg:h-96">
          <div
            ref={mountRef}
            aria-label="Interactive Three.js 3D model visualization"
            role="img"
            className="absolute inset-0 h-full w-full cursor-grab active:cursor-grabbing"
          />

          <div className="pointer-events-none absolute inset-x-3 bottom-2.5 flex items-center justify-between gap-2 text-[0.6rem] uppercase tracking-[0.12em] text-(--text-2) sm:inset-x-4 sm:bottom-3 sm:text-[0.68rem] sm:tracking-[0.16em]">
            <span className="truncate">Move pointer to orbit</span>
            <span className="shrink-0">WebGL · Three.js</span>
          </div>

          <div className="pointer-events-none absolute inset-0 z-10">
            {featuredNodes.map((project, index) => {
              const isSelected = selectedProject?.id === project.id;
              return (
                <motion.button
                  key={project.id}
                  type="button"
                  aria-label={`Inspect ${project.title}`}
                  style={{
                    left: `${16 + index * 21}%`,
                    top: `${22 + (index % 2) * 44}%`,
                  }}
                  animate={{ scale: isSelected ? 1.28 : [1, 1.15, 1] }}
                  transition={{
                    duration: 2.2,
                    repeat: isSelected ? 0 : Infinity,
                    delay: index * 0.2,
                  }}
                  onClick={() => setSelectedProject(project)}
                  className={`pointer-events-auto absolute flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border text-[0.65rem] font-semibold transition-colors ${
                    isSelected
                      ? "border-(--brand-1) bg-(--brand-1) text-(--button-text)"
                      : "border-(--line-strong) bg-(--surface-2) text-(--text-1) hover:border-(--brand-1)"
                  }`}
                >
                  0{index + 1}
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="min-h-52 min-w-0 rounded-2xl border border-(--line-soft) bg-(--surface-2) p-5 sm:min-h-60 sm:p-6">
        <AnimatePresence mode="wait">
          {selectedProject ? (
            <motion.div
              key={selectedProject.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="flex h-full flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="eyebrow">{selectedProject.tech} node</span>
                  <span className="text-xs text-(--text-2)">
                    {selectedProject.timeline}
                  </span>
                </div>
                <h3 className="mt-3 font-(--font-display) text-2xl text-(--text-1)">
                  {selectedProject.title}
                </h3>
                <p className="mt-1.5 text-sm font-medium text-(--brand-1)">
                  {selectedProject.role}
                </p>
                <p className="mt-2.5 text-sm leading-6 text-(--text-2) clamp-3">
                  {selectedProject.shortDescription}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-(--line-soft) pt-4">
                <div className="flex flex-wrap gap-1.5">
                  {(selectedProject.stack ?? []).slice(0, 3).map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-(--line-soft) px-2.5 py-0.5 text-xs text-(--text-2)"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
                <Link
                  to={getProjectDetailsPath(selectedProject.id)}
                  className="text-sm font-medium text-(--text-1) hover:text-(--brand-1)"
                >
                  Open case study →
                </Link>
              </div>
            </motion.div>
          ) : (
            <p className="text-sm text-(--text-2)">
              Select a numbered node in the 3D stage to inspect a project.
            </p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
