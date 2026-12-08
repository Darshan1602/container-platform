"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { cargoTypes } from "@/content/site";
import type { DeviceTier } from "@/lib/device-tier";

/** Written by GSAP, read every frame. */
export type CargoMotion = {
  /** 0 scattered → 1 stacked bay. */
  progress: number;
  /** 0..cargoTypes.length-1, which type is featured. */
  focus: number;
};

type Props = {
  motion: RefObject<CargoMotion>;
  tier: DeviceTier;
  active: boolean;
};

type Kind = (typeof cargoTypes)[number]["id"];

type Slot = {
  kind: Kind;
  /** Final bay position (metres, centred on origin). */
  rest: THREE.Vector3;
  /** Start scatter position. */
  start: THREE.Vector3;
  /** Start / rest euler (y only for most). */
  startRot: number;
  restRot: number;
};

const COLORS: Record<Kind, string> = {
  twenty: "#0b1626",
  forty: "#1a2638",
  hc: "#f4f6f8",
  reefer: "#ff5a1f",
};

/** ISO outer sizes in metres. */
const SIZE: Record<Kind, [number, number, number]> = {
  twenty: [6.06, 2.59, 2.44],
  forty: [12.19, 2.59, 2.44],
  hc: [12.19, 2.89, 2.44],
  reefer: [12.19, 2.89, 2.44],
};

function buildSlots(count: number): Slot[] {
  const kinds: Kind[] = [
    "twenty",
    "forty",
    "hc",
    "reefer",
    "forty",
    "twenty",
    "hc",
    "forty",
    "reefer",
    "twenty",
    "forty",
    "hc",
  ];
  const slots: Slot[] = [];
  // Bay cells fit a 40′ box; 20′ units centre in the same cell.
  const cellX = 13.4;
  const cellZ = 2.7;
  const cols = 3;

  for (let i = 0; i < count; i++) {
    const kind = kinds[i % kinds.length];
    const [, h] = SIZE[kind];
    const col = i % cols;
    const stack = Math.floor(i / cols);
    const tier = stack % 3;
    const lane = Math.floor(stack / 3);

    const rest = new THREE.Vector3(
      (col - (cols - 1) / 2) * cellX,
      h * 0.5 + tier * 3.05,
      lane * cellZ * 1.2,
    );

    const angle = (i / count) * Math.PI * 2 + 0.4;
    const radius = 22 + (i % 4) * 3.2;
    const start = new THREE.Vector3(
      Math.cos(angle) * radius,
      8 + (i % 5) * 2.4,
      Math.sin(angle) * radius * 0.6 - 2,
    );

    slots.push({
      kind,
      rest,
      start,
      startRot: angle + Math.PI / 3,
      restRot: 0,
    });
  }
  return slots;
}

function ContainerMesh({
  slot,
  motion,
  index,
  geometries,
}: {
  slot: Slot;
  motion: RefObject<CargoMotion>;
  index: number;
  geometries: Record<Kind, THREE.BoxGeometry>;
}) {
  const group = useRef<THREE.Group>(null);
  const kindIndex = cargoTypes.findIndex((c) => c.id === slot.kind);
  const mat = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: COLORS[slot.kind],
      metalness: slot.kind === "reefer" ? 0.35 : 0.15,
      roughness: slot.kind === "hc" ? 0.55 : 0.75,
      emissive: new THREE.Color("#ff5a1f"),
      emissiveIntensity: 0,
    });
  }, [slot.kind]);

  const tmp = useMemo(() => new THREE.Vector3(), []);

  useFrame(() => {
    const g = group.current;
    if (!g) return;
    const p = motion.current.progress;
    // Stagger each box so the bay builds bay-by-bay, not as one blob.
    const local = THREE.MathUtils.clamp((p - index * 0.035) / 0.55, 0, 1);
    const e = THREE.MathUtils.smootherstep(local, 0, 1);
    tmp.copy(slot.start).lerp(slot.rest, e);
    g.position.copy(tmp);
    g.rotation.y = THREE.MathUtils.lerp(slot.startRot, slot.restRot, e);
    g.rotation.x = THREE.MathUtils.lerp(0.35, 0, e);
    g.rotation.z = THREE.MathUtils.lerp(-0.15, 0, e);

    const focused = Math.round(motion.current.focus) === kindIndex && e > 0.7;
    mat.emissiveIntensity = THREE.MathUtils.lerp(mat.emissiveIntensity, focused ? 0.35 : 0, 0.12);
    g.scale.setScalar(THREE.MathUtils.lerp(g.scale.x || 1, focused ? 1.05 : 1, 0.12));
  });

  const [l, h, w] = SIZE[slot.kind];

  return (
    <group ref={group} scale={1}>
      <mesh geometry={geometries[slot.kind]} material={mat} />
      {/* End frame — short face, so it never reads as a giant wall while tumbling. */}
      <mesh position={[0, 0, -w / 2 - 0.02]}>
        <planeGeometry args={[l * 0.15, h * 0.88]} />
        <meshBasicMaterial color="#060b14" transparent opacity={0.5} />
      </mesh>
      {slot.kind === "reefer" ? (
        <mesh position={[l / 2 + 0.22, 0, 0]}>
          <boxGeometry args={[0.4, h * 0.5, w * 0.65]} />
          <meshStandardMaterial color="#8a97a8" metalness={0.5} roughness={0.4} />
        </mesh>
      ) : null}
    </group>
  );
}

function Yard({ motion, tier }: { motion: RefObject<CargoMotion>; tier: DeviceTier }) {
  const count = tier === "low" ? 8 : 12;
  const slots = useMemo(() => buildSlots(count), [count]);
  const geometries = useMemo(() => {
    const g = {} as Record<Kind, THREE.BoxGeometry>;
    (Object.keys(SIZE) as Kind[]).forEach((k) => {
      const [l, h, w] = SIZE[k];
      g[k] = new THREE.BoxGeometry(l, h, w);
    });
    return g;
  }, []);

  useEffect(
    () => () => {
      Object.values(geometries).forEach((g) => g.dispose());
    },
    [geometries],
  );

  return (
    <group position={[0, -2.2, 0]}>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.02, 0]}>
        <circleGeometry args={[28, 48]} />
        <meshBasicMaterial color="#0b1626" />
      </mesh>
      <gridHelper args={[40, 16, "#1a2638", "#121a28"]} position={[0, 0.01, 0]} />
      {slots.map((slot, i) => (
        <ContainerMesh key={i} slot={slot} motion={motion} index={i} geometries={geometries} />
      ))}
    </group>
  );
}

function CameraRig({ motion }: { motion: RefObject<CargoMotion> }) {
  const target = useMemo(() => new THREE.Vector3(), []);
  const look = useMemo(() => new THREE.Vector3(0, 3, 0), []);

  useFrame((state) => {
    const p = motion.current.progress;
    target.set(
      THREE.MathUtils.lerp(18, 8, p),
      THREE.MathUtils.lerp(14, 11, p),
      THREE.MathUtils.lerp(32, 24, p),
    );
    state.camera.position.lerp(target, 0.08);
    look.set(0, 4, 0);
    state.camera.lookAt(look);
  });
  return null;
}

export default function ContainersScene({ motion, tier, active }: Props) {
  return (
    <Canvas
      dpr={tier === "low" ? 1 : [1, 1.5]}
      frameloop={active ? "always" : "never"}
      camera={{ fov: 36, near: 0.1, far: 200, position: [14, 12, 28] }}
      gl={{ antialias: tier === "high", alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
      }}
    >
      <color attach="background" args={["#060b14"]} />
      <fog attach="fog" args={["#060b14", 35, 90]} />
      <ambientLight intensity={0.55} />
      <directionalLight position={[12, 22, 10]} intensity={1.4} color="#ffd7b5" />
      <directionalLight position={[-10, 8, -12]} intensity={0.45} color="#8fb4ff" />
      <Yard motion={motion} tier={tier} />
      <CameraRig motion={motion} />
    </Canvas>
  );
}
