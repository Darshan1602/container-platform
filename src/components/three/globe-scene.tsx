"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { ports, staticLanes, voyage, type PortId } from "@/content/site";
import type { DeviceTier } from "@/lib/device-tier";

/** Written by GSAP, read per frame. progress 0..1 across the voyage. */
export type GlobeMotion = { progress: number };

type Props = {
  motion: RefObject<GlobeMotion>;
  tier: DeviceTier;
  active: boolean;
};

const SIGNAL = new THREE.Color("#ff5a1f");
const PAPER = new THREE.Color("#f4f6f8");
const deg = THREE.MathUtils.degToRad;

function toVec(lat: number, lon: number, r = 1) {
  const phi = deg(lat);
  const lam = deg(lon);
  return new THREE.Vector3(
    r * Math.cos(phi) * Math.sin(lam),
    r * Math.sin(phi),
    r * Math.cos(phi) * Math.cos(lam),
  );
}

const portById = Object.fromEntries(ports.map((p) => [p.id, p])) as Record<
  PortId,
  (typeof ports)[number]
>;

/** Great-circle arc lifted off the surface in proportion to its length. */
function arcCurve(a: PortId, b: PortId) {
  const pa = portById[a];
  const pb = portById[b];
  const va = toVec(pa.lat, pa.lon);
  const vb = toVec(pb.lat, pb.lon);
  const angle = va.angleTo(vb);
  const lift = 0.04 + angle * 0.11;
  const points: THREE.Vector3[] = [];
  const steps = 64;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const v = new THREE.Vector3().copy(va).lerp(vb, t).normalize();
    // Slerp via normalized lerp is close enough for display; re-normalize keeps it on-sphere.
    v.multiplyScalar(1 + Math.sin(Math.PI * t) * lift);
    points.push(v);
  }
  return new THREE.CatmullRomCurve3(points);
}

/** Longitudes unwrapped eastward so the globe never spins backwards between stops. */
const STOP_LONS = (() => {
  const out: number[] = [];
  voyage.forEach((id, i) => {
    let lon = portById[id].lon;
    if (i > 0) while (lon < out[i - 1]) lon += 360;
    out.push(lon);
  });
  return out;
})();
const STOP_LATS = voyage.map((id) => portById[id].lat);

const dotVertex = /* glsl */ `
  uniform float uSize;
  varying float vFacing;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vec3 n = normalize(normalMatrix * position);
    vFacing = dot(n, normalize(-mv.xyz));
    gl_PointSize = uSize;
    gl_Position = projectionMatrix * mv;
  }
`;
const dotFragment = /* glsl */ `
  uniform vec3 uColor;
  varying float vFacing;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    if (dot(c, c) > 0.25) discard;
    float a = smoothstep(0.0, 0.55, vFacing);
    gl_FragColor = vec4(uColor, a * 0.62);
  }
`;

function LandDots({ dpr }: { dpr: number }) {
  const [geometry, setGeometry] = useState<THREE.BufferGeometry | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/data/land-dots.json")
      .then((r) => r.json() as Promise<number[]>)
      .then((flat) => {
        if (cancelled) return;
        const positions = new Float32Array((flat.length / 2) * 3);
        for (let i = 0; i < flat.length; i += 2) {
          const v = toVec(flat[i], flat[i + 1], 1.002);
          positions.set([v.x, v.y, v.z], (i / 2) * 3);
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
        setGeometry(g);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => () => geometry?.dispose(), [geometry]);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uSize: { value: 2.6 * dpr }, uColor: { value: PAPER } },
        vertexShader: dotVertex,
        fragmentShader: dotFragment,
        transparent: true,
        depthWrite: false,
      }),
    [dpr],
  );

  if (!geometry) return null;
  return <points geometry={geometry} material={material} />;
}

function Graticule() {
  const geometry = useMemo(() => {
    const pts: number[] = [];
    const push = (a: THREE.Vector3, b: THREE.Vector3) => pts.push(a.x, a.y, a.z, b.x, b.y, b.z);
    for (let lat = -60; lat <= 60; lat += 30) {
      for (let lon = -180; lon < 180; lon += 4) push(toVec(lat, lon, 1.001), toVec(lat, lon + 4, 1.001));
    }
    for (let lon = -180; lon < 180; lon += 30) {
      for (let lat = -88; lat < 88; lat += 4) push(toVec(lat, lon, 1.001), toVec(lat + 4, lon, 1.001));
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    return g;
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <lineSegments geometry={geometry}>
      <lineBasicMaterial color="#1a2638" transparent opacity={0.9} />
    </lineSegments>
  );
}

function Atmosphere() {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: /* glsl */ `
          varying vec3 vN;
          varying vec3 vV;
          void main() {
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            vN = normalize(normalMatrix * normal);
            vV = normalize(-mv.xyz);
            gl_Position = projectionMatrix * mv;
          }`,
        fragmentShader: /* glsl */ `
          varying vec3 vN;
          varying vec3 vV;
          void main() {
            // Back faces: brightest just outside the globe's edge, fading to nothing outward.
            float glow = pow(abs(dot(vN, vV)), 1.6);
            gl_FragColor = vec4(0.32, 0.47, 0.72, glow * 0.75);
          }`,
        side: THREE.BackSide,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  );
  return (
    <mesh scale={1.14} material={material}>
      <sphereGeometry args={[1, 64, 64]} />
    </mesh>
  );
}

type Leg = { curve: THREE.CatmullRomCurve3; geometry: THREE.TubeGeometry };

function Voyage({ motion, segments }: { motion: RefObject<GlobeMotion>; segments: number }) {
  const legs = useMemo<Leg[]>(
    () =>
      voyage.slice(0, -1).map((id, i) => {
        const curve = arcCurve(id, voyage[i + 1]);
        return { curve, geometry: new THREE.TubeGeometry(curve, segments, 0.0055, 6, false) };
      }),
    [segments],
  );
  const lanes = useMemo(
    () => staticLanes.map(([a, b]) => new THREE.TubeGeometry(arcCurve(a, b), segments, 0.003, 4, false)),
    [segments],
  );
  useEffect(
    () => () => {
      legs.forEach((l) => l.geometry.dispose());
      lanes.forEach((g) => g.dispose());
    },
    [legs, lanes],
  );

  const ship = useRef<THREE.Mesh>(null);
  const tmp = useMemo(() => new THREE.Vector3(), []);

  useFrame(() => {
    const f = motion.current.progress * legs.length;
    legs.forEach((leg, i) => {
      const t = THREE.MathUtils.clamp(f - i, 0, 1);
      const index = leg.geometry.index!;
      // Tube indices run along the path, so a draw range reveals the arc from its origin.
      const perSegment = index.count / segments;
      leg.geometry.setDrawRange(0, Math.floor(segments * t) * perSegment);
    });
    const legIndex = Math.min(legs.length - 1, Math.floor(f));
    const t = THREE.MathUtils.clamp(f - legIndex, 0, 1);
    if (ship.current) {
      legs[legIndex].curve.getPointAt(t, tmp);
      ship.current.position.copy(tmp);
    }
  });

  return (
    <group>
      {lanes.map((g, i) => (
        <mesh key={i} geometry={g}>
          <meshBasicMaterial color="#8a97a8" transparent opacity={0.35} />
        </mesh>
      ))}
      {legs.map((leg, i) => (
        <mesh key={i} geometry={leg.geometry}>
          <meshBasicMaterial color={SIGNAL} />
        </mesh>
      ))}
      <mesh ref={ship}>
        <sphereGeometry args={[0.022, 16, 16]} />
        <meshBasicMaterial color={PAPER} />
      </mesh>
    </group>
  );
}

function Ports() {
  const rings = useRef<THREE.Group>(null);
  const placed = useMemo(
    () =>
      ports.map((p) => {
        const pos = toVec(p.lat, p.lon, 1.004);
        const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), pos.clone().normalize());
        return { id: p.id, pos, q };
      }),
    [],
  );

  useFrame(({ clock }) => {
    rings.current?.children.forEach((ring, i) => {
      const t = (clock.elapsedTime * 0.5 + i * 0.37) % 1;
      ring.scale.setScalar(1 + t * 2.2);
      ((ring as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = (1 - t) * 0.7;
    });
  });

  return (
    <group>
      {placed.map((p) => (
        <mesh key={p.id} position={p.pos} quaternion={p.q}>
          <circleGeometry args={[0.016, 20]} />
          <meshBasicMaterial color={SIGNAL} />
        </mesh>
      ))}
      <group ref={rings}>
        {placed.map((p) => (
          <mesh key={p.id} position={p.pos} quaternion={p.q}>
            <ringGeometry args={[0.018, 0.024, 28]} />
            <meshBasicMaterial color={SIGNAL} transparent depthWrite={false} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function Globe({ motion, tier }: { motion: RefObject<GlobeMotion>; tier: DeviceTier }) {
  const group = useRef<THREE.Group>(null);
  const dpr = tier === "low" ? 1 : Math.min(1.5, typeof window === "undefined" ? 1 : window.devicePixelRatio);

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    const f = motion.current.progress * (voyage.length - 1);
    const i = Math.min(voyage.length - 2, Math.floor(f));
    const t = THREE.MathUtils.smootherstep(f - i, 0, 1);
    const lon = THREE.MathUtils.lerp(STOP_LONS[i], STOP_LONS[i + 1], t);
    const lat = THREE.MathUtils.lerp(STOP_LATS[i], STOP_LATS[i + 1], t);
    const sway = Math.sin(state.clock.elapsedTime * 0.25) * 0.04;
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, -deg(lon) + sway, 4, delta);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, deg(lat) * 0.55, 4, delta);
  });

  return (
    <group ref={group}>
      <mesh>
        <sphereGeometry args={[1, 64, 64]} />
        <meshBasicMaterial color="#0b1626" />
      </mesh>
      <Graticule />
      <LandDots dpr={dpr} />
      <Ports />
      <Voyage motion={motion} segments={tier === "low" ? 48 : 96} />
    </group>
  );
}

export default function GlobeScene({ motion, tier, active }: Props) {
  return (
    <Canvas
      dpr={tier === "low" ? 1 : [1, 1.5]}
      frameloop={active ? "always" : "never"}
      camera={{ fov: 30, near: 0.1, far: 20, position: [0, 0, 4.6] }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
    >
      <Atmosphere />
      <Globe motion={motion} tier={tier} />
    </Canvas>
  );
}
