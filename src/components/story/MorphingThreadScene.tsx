"use client";

import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  shapesAtProgress,
  chapterWeight,
  applyJitter,
  applyMouseInfluence,
} from "./threadMath";
import { smoothstep } from "./colorUtils";
import type { Vec3Like } from "./threadShapes";

const GOLD = "#B8912F";
const GOLD_LIGHT = "#E4CD85";

function toVectors(points: Vec3Like[]): THREE.Vector3[] {
  return points.map((p) => new THREE.Vector3(p.x, p.y, p.z));
}

function buildTube(points: Vec3Like[], radius: number): THREE.TubeGeometry {
  const curve = new THREE.CatmullRomCurve3(toVectors(points), false, "catmullrom", 0.4);
  return new THREE.TubeGeometry(curve, 56, radius, 8, false);
}

function replaceGeometry(mesh: THREE.Mesh | null, geom: THREE.BufferGeometry) {
  if (!mesh) {
    geom.dispose();
    return;
  }
  const old = mesh.geometry;
  mesh.geometry = geom;
  old.dispose();
}

const DASH_CHUNKS = 6;
const DASH_VISIBLE_FRACTION = 0.55;

function buildDashedTubes(points: Vec3Like[], radius: number): THREE.TubeGeometry[] {
  const curve = new THREE.CatmullRomCurve3(toVectors(points), false, "catmullrom", 0.4);
  const sampled = curve.getPoints(60);
  const chunkSize = Math.floor(sampled.length / DASH_CHUNKS);
  const visibleLen = Math.max(2, Math.floor(chunkSize * DASH_VISIBLE_FRACTION));
  const tubes: THREE.TubeGeometry[] = [];
  for (let c = 0; c < DASH_CHUNKS; c++) {
    const start = c * chunkSize;
    const slice = sampled.slice(start, start + visibleLen);
    if (slice.length < 2) continue;
    const subCurve = new THREE.CatmullRomCurve3(slice, false);
    tubes.push(new THREE.TubeGeometry(subCurve, 12, radius, 6, false));
  }
  return tubes;
}

const N_BEADS = 8;

export default function MorphingThreadScene({
  progressRef,
}: {
  progressRef: React.RefObject<number>;
}) {
  const meshA = useRef<THREE.Mesh>(null);
  const dashGroup = useRef<THREE.Group>(null);
  const beadRefs = useRef<(THREE.Mesh | null)[]>([]);
  const mouse = useRef({ x: 0, y: 0 });

  useEffect(() => {
    function onMove(e: PointerEvent) {
      mouse.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.current.y = -(e.clientY / window.innerHeight - 0.5) * 2;
    }
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useFrame((state) => {
    const progress = progressRef.current ?? 0;
    const time = state.clock.elapsedTime;
    const shapes = shapesAtProgress(progress);

    const restlessness = chapterWeight(progress, 1) * 0.05;
    const mouseStrength = chapterWeight(progress, 0) * 0.5;

    const pointsA = applyMouseInfluence(
      applyJitter(shapes.a, time, restlessness),
      mouse.current,
      mouseStrength,
    );
    const pointsB = applyMouseInfluence(
      applyJitter(shapes.b, time, restlessness),
      mouse.current,
      mouseStrength,
    );
    const pointsC = applyMouseInfluence(
      applyJitter(shapes.c, time, restlessness),
      mouse.current,
      mouseStrength,
    );

    replaceGeometry(meshA.current, buildTube(pointsA, 0.07));

    // Beads ("Unclear") and dashes ("Missing") only become the visual focus
    // from chapter 3 into chapter 4 — kept small/faint before that so they
    // don't clutter the chapter 0-1 knot as stray marbles.
    const markerVisibility = smoothstep(0.62, 0.82, progress);

    const curveB = new THREE.CatmullRomCurve3(toVectors(pointsB), false, "catmullrom", 0.4);
    beadRefs.current.forEach((bead, i) => {
      if (!bead) return;
      const t = i / (N_BEADS - 1);
      const p = curveB.getPointAt(Math.min(0.999, t));
      bead.position.copy(p);
      const scale = 0.25 + 0.75 * markerVisibility;
      bead.scale.setScalar(scale);
      const mat = bead.material as THREE.MeshStandardMaterial;
      mat.opacity = 0.25 + 0.75 * markerVisibility;
    });

    if (dashGroup.current) {
      const tubes = buildDashedTubes(pointsC, 0.06);
      dashGroup.current.children.forEach((child, i) => {
        const mesh = child as THREE.Mesh;
        if (tubes[i]) replaceGeometry(mesh, tubes[i]);
        const mat = mesh.material as THREE.MeshStandardMaterial;
        mat.opacity = 0.2 + 0.8 * markerVisibility;
      });
    }
  });

  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight position={[4, 5, 6]} intensity={1.6} color="#fff6e0" />
      <directionalLight position={[-5, -2, 3]} intensity={0.5} color="#cfe8da" />
      <pointLight position={[0, 0, 4]} intensity={0.4} color={GOLD_LIGHT} />

      <mesh ref={meshA}>
        <bufferGeometry />
        <meshStandardMaterial color={GOLD} metalness={0.9} roughness={0.28} />
      </mesh>

      {Array.from({ length: N_BEADS }).map((_, i) => (
        <mesh key={i} ref={(el) => { beadRefs.current[i] = el; }}>
          <sphereGeometry args={[0.1, 16, 16]} />
          <meshStandardMaterial
            color={GOLD_LIGHT}
            metalness={0.7}
            roughness={0.2}
            emissive={GOLD_LIGHT}
            emissiveIntensity={0.35}
            transparent
          />
        </mesh>
      ))}

      <group ref={dashGroup}>
        {Array.from({ length: DASH_CHUNKS }).map((_, i) => (
          <mesh key={i}>
            <bufferGeometry />
            <meshStandardMaterial color={GOLD} metalness={0.85} roughness={0.35} transparent />
          </mesh>
        ))}
      </group>
    </>
  );
}
