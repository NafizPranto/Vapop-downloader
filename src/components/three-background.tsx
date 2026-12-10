"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * Lightweight ambient 3D scene:
 *  - A drifting field of glowing dust particles
 *  - A handful of slowly tumbling "glass" shards (icosahedron / torus knot / octahedron)
 *  - Pointer parallax on the camera
 *
 * Deliberately tiny: capped pixel ratio, one draw loop, zero lights where
 * emissive + additive materials suffice. Skipped entirely for reduced motion.
 */
export default function ThreeBackground() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x04060c, 0.055);

    const camera = new THREE.PerspectiveCamera(
      55,
      mount.clientWidth / mount.clientHeight,
      0.1,
      100,
    );
    camera.position.set(0, 0.4, 11);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.setClearColor(0x000000, 0);
    mount.appendChild(renderer.domElement);

    /* ---------- Lights ---------- */
    scene.add(new THREE.AmbientLight(0x8ab4ff, 0.55));
    const key = new THREE.DirectionalLight(0xe0f2fe, 1.15);
    key.position.set(4, 6, 6);
    scene.add(key);
    const rimCyan = new THREE.PointLight(0x22d3ee, 30, 40, 1.8);
    rimCyan.position.set(-6, 2, 2);
    scene.add(rimCyan);
    const rimFuchsia = new THREE.PointLight(0xe879f9, 26, 40, 1.8);
    rimFuchsia.position.set(6, -3, -1);
    scene.add(rimFuchsia);
    const rimIndigo = new THREE.PointLight(0x818cf8, 34, 44, 1.8);
    rimIndigo.position.set(0, 4, -6);
    scene.add(rimIndigo);

    /* ---------- Glass shards ---------- */
    type Shard = {
      mesh: THREE.Mesh;
      wire: THREE.LineSegments;
      speed: number;
      floatAmp: number;
      floatPhase: number;
      baseY: number;
      spin: THREE.Vector3;
    };
    const shards: Shard[] = [];

    const shardSpecs: Array<{
      geometry: THREE.BufferGeometry;
      color: number;
      position: [number, number, number];
      scale: number;
    }> = [
      { geometry: new THREE.IcosahedronGeometry(1.35, 0), color: 0x67e8f9, position: [-5.4, 1.6, -2.4], scale: 1 },
      { geometry: new THREE.TorusKnotGeometry(0.85, 0.24, 96, 12), color: 0xa5b4fc, position: [5.2, -1.4, -3.2], scale: 1 },
      { geometry: new THREE.OctahedronGeometry(1.05, 0), color: 0xf0abfc, position: [4.6, 2.6, -1.6], scale: 1 },
      { geometry: new THREE.IcosahedronGeometry(0.8, 1), color: 0x99f6e4, position: [-4.2, -2.4, -1.2], scale: 1 },
      { geometry: new THREE.TorusGeometry(1.0, 0.16, 12, 48), color: 0x7dd3fc, position: [0.6, 3.4, -5.5], scale: 1 },
    ];

    for (const spec of shardSpecs) {
      const material = new THREE.MeshPhysicalMaterial({
        color: spec.color,
        metalness: 0.1,
        roughness: 0.08,
        transparent: true,
        opacity: 0.5,
        transmission: 0.55,
        thickness: 1.4,
        emissive: spec.color,
        emissiveIntensity: 0.16,
        clearcoat: 1,
        clearcoatRoughness: 0.15,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(spec.geometry, material);
      mesh.position.set(...spec.position);
      mesh.scale.setScalar(spec.scale);
      scene.add(mesh);

      const wire = new THREE.LineSegments(
        new THREE.EdgesGeometry(spec.geometry, 24),
        new THREE.LineBasicMaterial({
          color: spec.color,
          transparent: true,
          opacity: 0.35,
        }),
      );
      mesh.add(wire);

      shards.push({
        mesh,
        wire,
        speed: 0.16 + Math.random() * 0.12,
        floatAmp: 0.45 + Math.random() * 0.35,
        floatPhase: Math.random() * Math.PI * 2,
        baseY: spec.position[1],
        spin: new THREE.Vector3(
          (Math.random() - 0.5) * 0.35,
          (Math.random() - 0.5) * 0.35,
          (Math.random() - 0.5) * 0.25,
        ),
      });
    }

    /* ---------- Particle dust ---------- */
    const COUNT = window.innerWidth < 768 ? 260 : 520;
    const positions = new Float32Array(COUNT * 3);
    const colors = new Float32Array(COUNT * 3);
    const palette = [
      new THREE.Color(0x67e8f9),
      new THREE.Color(0xa5b4fc),
      new THREE.Color(0xf0abfc),
      new THREE.Color(0xe0f2fe),
    ];
    for (let i = 0; i < COUNT; i++) {
      const radius = 5 + Math.random() * 14;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta) * 0.55;
      positions[i * 3 + 2] = radius * Math.cos(phi) - 3;
      const c = palette[(Math.random() * palette.length) | 0];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    particleGeometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    const particleMaterial = new THREE.PointsMaterial({
      size: 0.075,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });
    const particles = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particles);

    /* ---------- Pointer parallax ---------- */
    const pointer = { x: 0, y: 0 };
    const onPointerMove = (event: PointerEvent) => {
      pointer.x = (event.clientX / window.innerWidth - 0.5) * 2;
      pointer.y = (event.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const onResize = () => {
      if (!mount) return;
      camera.aspect = mount.clientWidth / mount.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(mount.clientWidth, mount.clientHeight);
    };
    window.addEventListener("resize", onResize);

    /* ---------- Loop ---------- */
    const clock = new THREE.Clock();
    let raf = 0;

    const renderFrame = () => {
      const elapsed = clock.getElapsedTime();

      // camera drift + pointer parallax (lerped)
      const targetX = pointer.x * 1.1;
      const targetY = 0.4 - pointer.y * 0.7;
      camera.position.x += (targetX - camera.position.x) * 0.035;
      camera.position.y += (targetY - camera.position.y) * 0.035;
      camera.lookAt(0, 0, -2);

      for (const shard of shards) {
        shard.mesh.rotation.x += shard.spin.x * 0.008;
        shard.mesh.rotation.y += shard.spin.y * 0.008;
        shard.mesh.rotation.z += shard.spin.z * 0.008;
        shard.mesh.position.y =
          shard.baseY + Math.sin(elapsed * shard.speed * 2 + shard.floatPhase) * shard.floatAmp;
      }

      particles.rotation.y = elapsed * 0.014;
      particles.rotation.x = Math.sin(elapsed * 0.05) * 0.05;

      renderer.render(scene, camera);
    };

    const tick = () => {
      if (!document.hidden) renderFrame();
      raf = window.requestAnimationFrame(tick);
    };

    if (reduced) {
      renderFrame(); // single static frame, no loop
    } else {
      raf = window.requestAnimationFrame(tick);
    }

    /* ---------- Cleanup ---------- */
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      scene.traverse((obj) => {
        const anyObj = obj as unknown as {
          geometry?: THREE.BufferGeometry;
          material?: THREE.Material | THREE.Material[];
        };
        anyObj.geometry?.dispose?.();
        if (Array.isArray(anyObj.material)) {
          anyObj.material.forEach((m) => m.dispose());
        } else {
          anyObj.material?.dispose?.();
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 [&>canvas]:!h-full [&>canvas]:!w-full"
    />
  );
}
