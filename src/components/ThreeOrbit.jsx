import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { getProjectDetailsPath } from "../lib/site";

export default function ThreeOrbit({ projects = [] }) {
  const mountRef = useRef(null);
  const [selectedProject, setSelectedProject] = useState(null);
  const reducedMotionRef = useRef(false);
  const pointer = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;
    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    reducedMotionRef.current = Boolean(reduceMotion?.matches);
    const handleMotionPreference = (event) => { reducedMotionRef.current = event.matches; };
    reduceMotion?.addEventListener?.("change", handleMotionPreference);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.z = 5;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      // WebGL is unavailable in test environments and older browsers.
      return undefined;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mount.appendChild(renderer.domElement);

    const group = new THREE.Group();
    const geometry = new THREE.IcosahedronGeometry(1.35, 1);
    const material = new THREE.MeshBasicMaterial({ color: 0x8ee7c6, wireframe: true, transparent: true, opacity: 0.7 });
    group.add(new THREE.Mesh(geometry, material));
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.7, 0.012, 10, 96), new THREE.MeshBasicMaterial({ color: 0xf1b56b, transparent: true, opacity: 0.8 }));
    ring.rotation.x = 0.9;
    group.add(ring);
    scene.add(group);

    const particleCount = 90;
    const particlePositions = new Float32Array(particleCount * 3);
    for (let index = 0; index < particlePositions.length; index += 1) {
      particlePositions[index] = (Math.random() - 0.5) * 8;
    }
    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3));
    const particleMaterial = new THREE.PointsMaterial({
      color: 0x78d6d0,
      size: 0.025,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    });
    const particles = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particles);

    const resize = () => { const { width, height } = mount.getBoundingClientRect(); renderer.setSize(width, height, false); camera.aspect = width / Math.max(height, 1); camera.updateProjectionMatrix(); };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(mount);
    let frame;
    const handlePointerMove = (event) => {
      const bounds = mount.getBoundingClientRect();
      pointer.current = {
        x: ((event.clientX - bounds.left) / Math.max(bounds.width, 1) - 0.5) * 0.35,
        y: ((event.clientY - bounds.top) / Math.max(bounds.height, 1) - 0.5) * 0.25,
      };
    };
    const handlePointerLeave = () => { pointer.current = { x: 0, y: 0 }; };
    mount.addEventListener("pointermove", handlePointerMove);
    mount.addEventListener("pointerleave", handlePointerLeave);
    const animate = () => {
      if (!reducedMotionRef.current) {
        group.rotation.y += 0.004;
        group.rotation.x = Math.sin(Date.now() * 0.0005) * 0.12;
        group.rotation.y += (pointer.current.x - group.rotation.y * 0.02) * 0.01;
        camera.position.x += (pointer.current.x - camera.position.x) * 0.03;
        camera.position.y += (-pointer.current.y - camera.position.y) * 0.03;
        camera.lookAt(0, 0, 0);
        particles.rotation.y -= 0.0005;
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
      geometry.dispose(); material.dispose(); ring.geometry.dispose(); ring.material.dispose();
      particleGeometry.dispose(); particleMaterial.dispose();
      renderer.dispose(); renderer.domElement.remove();
    };
  }, []);

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col items-center gap-3">
      <div className="relative h-64 w-full overflow-hidden rounded-2xl bg-[radial-gradient(circle_at_center,rgba(142,231,198,.13),transparent_65%)] sm:h-72">
        <div ref={mountRef} aria-label="Interactive three dimensional interface visualization" role="img" className="absolute inset-0 h-full w-full cursor-crosshair" />
        <div className="pointer-events-none absolute inset-0 z-10">
        {projects.slice(0, 4).map((project, index) => (
          <motion.button
            key={project.id}
            type="button"
            aria-label={`Show ${project.title}`}
            className="pointer-events-auto absolute h-4 w-4 rounded-full border-2 border-(--surface-0) bg-(--brand-2) shadow-[0_0_16px_rgba(142,231,198,.95)] transition-transform hover:scale-150 focus-visible:scale-150"
            style={{ left: `${14 + index * 23}%`, top: `${18 + (index % 2) * 48}%` }}
            animate={{ scale: [1, 1.18, 1] }}
            transition={{ duration: 2.4, repeat: Infinity, delay: index * 0.25 }}
            onClick={() => setSelectedProject(project)}
          />
        ))}
        </div>
      </div>
      <AnimatePresence mode="wait">
        {selectedProject && (
          <motion.div key={selectedProject.id} className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={`${selectedProject.title} project preview`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelectedProject(null)}>
            <motion.div className="relative grid w-full max-w-2xl gap-5 rounded-3xl border border-(--line-soft) bg-(--surface-2) p-5 pr-12 shadow-2xl sm:grid-cols-[1fr_0.9fr] sm:p-6 sm:pr-14" initial={{ opacity: 0, scale: 0.94, y: 18 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.94, y: 18 }} onClick={(event) => event.stopPropagation()}>
            <button type="button" aria-label="Close project card" onClick={() => setSelectedProject(null)} className="absolute right-4 top-4 z-10 inline-flex h-8 w-8 items-center justify-center rounded-full border border-(--line-soft) text-lg text-(--text-2) transition hover:border-(--brand-1) hover:text-(--text-1)">×</button>
            <div className="min-w-0">
              <p className="text-[0.6rem] font-semibold uppercase tracking-[0.18em] text-(--brand-2)">{selectedProject.tech} project</p>
              <h3 className="mt-1 truncate text-base font-semibold">{selectedProject.title}</h3>
              <p className="mt-1 line-clamp-2 text-xs leading-5 text-(--text-2)">{selectedProject.shortDescription}</p>
              <Link to={getProjectDetailsPath(selectedProject.id)} className="mt-3 inline-flex rounded-full bg-(--brand-1) px-3 py-1.5 text-xs font-semibold text-(--surface-0)">View case study ↗</Link>
            </div>
            <div className="project-media-stage aspect-video min-h-20 overflow-hidden rounded-xl p-1.5">
              {selectedProject.image ? <img src={selectedProject.image} alt={`${selectedProject.title} banner`} className="h-full w-full rounded-lg object-cover" /> : <span className="flex h-full items-center justify-center text-center text-[0.65rem] text-(--text-2)">Project preview</span>}
            </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
