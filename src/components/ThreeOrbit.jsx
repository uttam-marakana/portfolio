import { useEffect, useRef } from "react";
import * as THREE from "three";

export default function ThreeOrbit() {
  const mountRef = useRef(null);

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

  return <div ref={mountRef} aria-label="Animated three dimensional interface visualization" role="img" className="h-64 w-full" />;
}
