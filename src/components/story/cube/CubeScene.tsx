"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox, MeshTransmissionMaterial, Environment, Lightformer, ContactShadows } from "@react-three/drei";
import { EffectComposer, Bloom, Vignette, Noise } from "@react-three/postprocessing";
import * as THREE from "three";
import { BLOCKS } from "./cubeLayout";
import { cubeAtProgress } from "./cubeJourney";

const EMERALD = "#0E3B2C";
const GOLD = "#B8912F";
const GOLD_LIGHT = "#E4CD85";

function damp(current: number, target: number, lambda: number, dt: number) {
  return THREE.MathUtils.damp(current, target, lambda, dt);
}

function Block({
  index,
  mouse,
  decoded,
}: {
  index: number;
  mouse: React.RefObject<{ x: number; y: number }>;
  decoded: boolean;
}) {
  const ref = useRef<THREE.Mesh>(null);
  const block = BLOCKS[index];
  const dir = useMemo(() => {
    const v = new THREE.Vector3(...block.grid);
    return v.lengthSq() > 0 ? v.clone().normalize() : v;
  }, [block.grid]);

  useFrame((_, dt) => {
    const mesh = ref.current;
    if (!mesh) return;

    if (decoded) {
      mesh.position.x = damp(mesh.position.x, block.clusterPos[0], 4, dt);
      mesh.position.y = damp(mesh.position.y, block.clusterPos[1], 4, dt);
      mesh.position.z = damp(mesh.position.z, block.clusterPos[2], 4, dt);
    } else {
      const m = mouse.current;
      const mouseDir = new THREE.Vector3(m.x, m.y, 0.3).normalize();
      const push = Math.max(0, dir.dot(mouseDir)) * 0.35;
      const tx = block.grid[0] + dir.x * push;
      const ty = block.grid[1] + dir.y * push;
      const tz = block.grid[2] + dir.z * push;
      mesh.position.x = damp(mesh.position.x, tx, 5, dt);
      mesh.position.y = damp(mesh.position.y, ty, 5, dt);
      mesh.position.z = damp(mesh.position.z, tz, 5, dt);
    }
  });

  return (
    <mesh ref={ref} position={block.grid}>
      <RoundedBox args={[0.46, 0.46, 0.46]} radius={0.07} smoothness={2}>
        <MeshTransmissionMaterial
          transmission={1}
          thickness={0.35}
          roughness={0.06}
          chromaticAberration={0.04}
          anisotropy={0}
          color="#ffffff"
          attenuationColor={EMERALD}
          attenuationDistance={0.9}
          ior={1.5}
          samples={1}
          resolution={128}
          clearcoat={1}
          clearcoatRoughness={0.1}
        />
      </RoundedBox>
      <lineSegments>
        <edgesGeometry args={[new THREE.BoxGeometry(0.46, 0.46, 0.46)]} />
        <lineBasicMaterial color={GOLD_LIGHT} transparent opacity={0.6} />
      </lineSegments>
    </mesh>
  );
}

export default function CubeScene({
  decoded,
  progressRef,
}: {
  decoded: boolean;
  progressRef: React.RefObject<number>;
}) {
  const travelRef = useRef<THREE.Group>(null);
  const groupRef = useRef<THREE.Group>(null);
  const mouse = useRef({ x: 0, y: 0 });
  const coreRef = useRef<THREE.Mesh>(null);

  useEffect(() => {
    function onMove(e: PointerEvent) {
      mouse.current.x = e.clientX / window.innerWidth - 0.5;
      mouse.current.y = -(e.clientY / window.innerHeight - 0.5);
    }
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  const spinRef = useRef(0);

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;

    if (travelRef.current) {
      const target = cubeAtProgress(progressRef.current ?? 0);
      travelRef.current.position.x = damp(travelRef.current.position.x, target.position[0], 5, dt);
      travelRef.current.position.y = damp(travelRef.current.position.y, target.position[1], 5, dt);
      travelRef.current.position.z = damp(travelRef.current.position.z, target.position[2], 5, dt);
      const s = damp(travelRef.current.scale.x, target.scale, 5, dt);
      travelRef.current.scale.setScalar(s);
    }

    if (groupRef.current) {
      if (decoded) {
        // Freeze to a clean frontal angle so the clusters settle at fixed
        // screen positions that match the HTML labels, instead of drifting
        // as the idle spin continues.
        groupRef.current.rotation.x = damp(groupRef.current.rotation.x, 0, 3, dt);
        groupRef.current.rotation.y = damp(groupRef.current.rotation.y, 0, 3, dt);
        groupRef.current.rotation.z = damp(groupRef.current.rotation.z, 0, 3, dt);
        groupRef.current.position.y = damp(groupRef.current.position.y, 0, 3, dt);
      } else {
        spinRef.current += dt * 0.12;
        groupRef.current.rotation.y = damp(groupRef.current.rotation.y, spinRef.current, 2, dt);
        const targetTiltX = mouse.current.y * 0.3;
        const targetTiltZ = -mouse.current.x * 0.25;
        groupRef.current.rotation.x = damp(groupRef.current.rotation.x, targetTiltX, 3, dt);
        groupRef.current.rotation.z = damp(groupRef.current.rotation.z, targetTiltZ, 3, dt);
        groupRef.current.position.y = Math.sin(t * 0.6) * 0.12;
      }
    }
    if (coreRef.current) {
      coreRef.current.rotation.y = t * 0.12;
      coreRef.current.rotation.x = t * 0.08;
    }
  });

  return (
    <>
      <ambientLight intensity={0.7} />
      <directionalLight position={[3, 4, 5]} intensity={1.8} color="#fff7e6" />
      <directionalLight position={[-3, 1, 2]} intensity={0.8} color="#bfe8d4" />

      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={12} color="#fff7e6" scale={[8, 8, 1]} position={[0, 5, 3]} rotation={[-Math.PI / 2.2, 0, 0]} />
        <Lightformer form="rect" intensity={9} color="#4fae79" scale={[5, 4, 1]} position={[-5, 0.5, 3]} rotation={[0, Math.PI / 2.6, 0]} />
        <Lightformer form="rect" intensity={11} color={GOLD_LIGHT} scale={[5, 4, 1]} position={[5, 0.5, 3]} rotation={[0, -Math.PI / 2.6, 0]} />
        <Lightformer form="ring" intensity={6} color="#ffffff" scale={3} position={[0, 0, 5]} />
      </Environment>

      <group ref={travelRef}>
        <group ref={groupRef}>
          <mesh ref={coreRef}>
            <icosahedronGeometry args={[0.32, 1]} />
            <meshStandardMaterial color={GOLD_LIGHT} emissive={GOLD} emissiveIntensity={0.55} metalness={0.6} roughness={0.35} />
          </mesh>
          <pointLight position={[0, 0, 0]} intensity={0.7} color={GOLD_LIGHT} distance={4} decay={2} />

          {BLOCKS.map((b) => (
            <Block key={b.id} index={b.id} mouse={mouse} decoded={decoded} />
          ))}
        </group>

        <ContactShadows position={[0, -1.6, 0]} opacity={0.5} scale={8} blur={2.4} far={3} color="#04140F" />
      </group>

      <EffectComposer multisampling={0}>
        <Bloom intensity={0.35} luminanceThreshold={0.4} luminanceSmoothing={0.35} mipmapBlur />
        <Vignette eskil={false} offset={0.2} darkness={0.7} />
        <Noise opacity={0.025} />
      </EffectComposer>
    </>
  );
}
