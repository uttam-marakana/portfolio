import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { getProjectDetailsPath } from "../lib/site";

export default function ThreeOrbit({ projects = [] }) {
  const mountRef = useRef(null);
  const [selectedProject, setSelectedProject] = useState(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;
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

    const resize = () => { const { width, height } = mount.getBoundingClientRect(); renderer.setSize(width, height, false); camera.aspect = width / Math.max(height, 1); camera.updateProjectionMatrix(); };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(mount);
    let frame;
    const animate = () => { group.rotation.y += 0.004; group.rotation.x = Math.sin(Date.now() * 0.0005) * 0.12; renderer.render(scene, camera); frame = requestAnimationFrame(animate); };
    animate();
    return () => { cancelAnimationFrame(frame); observer.disconnect(); geometry.dispose(); material.dispose(); ring.geometry.dispose(); ring.material.dispose(); renderer.dispose(); renderer.domElement.remove(); };
  }, []);

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col items-center gap-3">
      <div className="relative h-64 w-full overflow-hidden rounded-2xl bg-[radial-gradient(circle_at_center,rgba(142,231,198,.13),transparent_65%)] sm:h-72">
        <div ref={mountRef} aria-label="Animated three dimensional interface visualization" role="img" className="absolute inset-0 h-full w-full" />
        <div className="pointer-events-none absolute inset-0 z-10">
        {projects.slice(0, 4).map((project, index) => (
          <motion.button
            key={project.id}
            type="button"
            aria-label={`Show ${project.title}`}
            className="pointer-events-auto absolute flex h-8 w-8 items-center justify-center rounded-full border-2 border-(--surface-0) bg-(--brand-2) text-xs font-bold text-(--surface-0) shadow-[0_0_22px_rgba(142,231,198,.95)]"
            style={{ left: `${14 + index * 23}%`, top: `${18 + (index % 2) * 48}%` }}
            animate={{ scale: [1, 1.18, 1] }}
            transition={{ duration: 2.4, repeat: Infinity, delay: index * 0.25 }}
            onClick={() => setSelectedProject(project)}
          >{index + 1}</motion.button>
        ))}
        </div>
        <div className="pointer-events-none absolute bottom-3 left-1/2 z-10 -translate-x-1/2 rounded-full border border-(--line-soft) bg-(--surface-2)/70 px-3 py-1 text-[0.6rem] uppercase tracking-[0.18em] text-(--text-2) backdrop-blur">Select a project</div>
      </div>
      <AnimatePresence mode="wait">
        {selectedProject && (
          <motion.div key={selectedProject.id} className="relative grid w-full gap-3 rounded-2xl border border-(--line-soft) bg-(--surface-2)/90 p-3 pr-11 shadow-2xl backdrop-blur-md sm:grid-cols-[1fr_0.8fr] sm:p-4 sm:pr-12" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
            <button type="button" aria-label="Close project card" onClick={() => setSelectedProject(null)} className="absolute right-3 top-3 z-10 inline-flex h-7 w-7 items-center justify-center rounded-full border border-(--line-soft) text-sm text-(--text-2) transition hover:border-(--brand-1) hover:text-(--text-1)">×</button>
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
        )}
      </AnimatePresence>
    </div>
  );
}
