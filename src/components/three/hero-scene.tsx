"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Sky, useGLTF, useTexture } from "@react-three/drei";
import {
  Component,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
  type RefObject,
} from "react";
import * as THREE from "three";
import { KTX2Loader } from "three/examples/jsm/loaders/KTX2Loader.js";
import { Water } from "three/examples/jsm/objects/Water.js";
import type { DeviceTier } from "@/lib/device-tier";

/** Written by GSAP in the hero section, read every frame here. 0..1 each. */
export type HeroMotion = {
  intro: number;
  scroll: number;
  pointerX: number;
  pointerY: number;
};

type Props = {
  motion: RefObject<HeroMotion>;
  tier: DeviceTier;
  active: boolean;
  /** Fires as soon as the WebGL canvas paints (sky). */
  onReady: () => void;
  onError?: (message: string) => void;
};

class SceneErrorBoundary extends Component<
  { children: ReactNode; onError?: (message: string) => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: Error) {
    this.props.onError?.(error.message || "WebGL scene failed");
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

// Low dusk sun, behind-left of the ship, so the hull reads as a silhouette.
const SUN = new THREE.Vector3().setFromSphericalCoords(
  1,
  THREE.MathUtils.degToRad(89.1),
  THREE.MathUtils.degToRad(196),
);

const SHIP_START_X = 340;
const SHIP_REST_X = 40;
const SHIP_YAW = -Math.PI / 2;

/** Hero always uses the light LOD — far framing makes the heavy model waste. */
export const HERO_SHIP_URL = "/models/container-ship-lod2.glb";

function frameFit(aspect: number) {
  return THREE.MathUtils.clamp(1.45 / aspect, 1, 2.8);
}

let ktx2: KTX2Loader | null = null;

function Ship({ motion }: { motion: RefObject<HeroMotion> }) {
  const gl = useThree((s) => s.gl);
  const portrait = useThree((s) => s.size.width / s.size.height < 1);
  const restX = portrait ? 0 : SHIP_REST_X;
  const drift = portrait ? 70 : 100;

  const { scene } = useGLTF(HERO_SHIP_URL, false, true, (loader) => {
    if (!ktx2) ktx2 = new KTX2Loader().setTranscoderPath("/basis/").detectSupport(gl);
    loader.setKTX2Loader(ktx2 as unknown as Parameters<typeof loader.setKTX2Loader>[0]);
  });

  const group = useRef<THREE.Group>(null);
  const propeller = useMemo(() => scene.getObjectByName("propeller"), [scene]);
  const radar = useMemo(() => scene.getObjectByName("radar_scanner"), [scene]);

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    const { intro, scroll } = motion.current;
    const t = state.clock.elapsedTime;

    g.position.x = THREE.MathUtils.lerp(SHIP_START_X, restX, intro) - scroll * drift;
    g.position.y = Math.sin(t * 0.6) * 0.3;
    g.rotation.z = Math.sin(t * 0.45) * 0.01;
    g.rotation.x = Math.sin(t * 0.35 + 1) * 0.005;

    if (propeller) propeller.rotation.z += delta * 2.4;
    if (radar) radar.rotation.y += delta * 1.1;
  });

  return (
    <group ref={group}>
      <primitive object={scene} rotation-y={SHIP_YAW} />
    </group>
  );
}

function Ocean({ tier }: { tier: DeviceTier }) {
  const normals = useTexture("/textures/waternormals.jpg");

  const water = useMemo(() => {
    normals.wrapS = normals.wrapT = THREE.RepeatWrapping;
    const size = tier === "low" ? 256 : 512;
    return new Water(new THREE.PlaneGeometry(20000, 20000), {
      textureWidth: size,
      textureHeight: size,
      waterNormals: normals,
      sunDirection: SUN.clone(),
      sunColor: 0xffc9a0,
      waterColor: 0x03101c,
      distortionScale: 2.4,
      fog: true,
    });
  }, [normals, tier]);

  useEffect(
    () => () => {
      water.geometry.dispose();
      (water.material as THREE.ShaderMaterial).dispose();
    },
    [water],
  );

  useFrame((_, delta) => {
    (water.material as THREE.ShaderMaterial).uniforms.time.value += delta * 0.35;
  });

  return <primitive object={water} rotation-x={-Math.PI / 2} />;
}

function CameraRig({ motion }: { motion: RefObject<HeroMotion> }) {
  const camera = useThree((s) => s.camera);
  const target = useMemo(() => new THREE.Vector3(), []);
  const look = useMemo(() => new THREE.Vector3(), []);
  const aspect = useThree((s) => s.size.width / s.size.height);

  useFrame(() => {
    const { intro, scroll, pointerX, pointerY } = motion.current;
    const fit = frameFit(aspect);
    target.set(
      pointerX * 8 - scroll * 40,
      THREE.MathUtils.lerp(13, 36, scroll) * Math.sqrt(fit) + pointerY * 2,
      (THREE.MathUtils.lerp(250, 170, scroll) + (1 - intro) * 60) * fit,
    );
    camera.position.lerp(target, 0.06);
    const tilt = aspect < 1 ? 55 * (1 - scroll) : 0;
    look.set(-scroll * 70, THREE.MathUtils.lerp(12, 6, scroll) - tilt, 0);
    camera.lookAt(look);
  });

  return null;
}

export default function HeroScene({ motion, tier, active, onReady, onError }: Props) {
  const sunPosition = useMemo(() => SUN.clone().multiplyScalar(450000), []);
  const readyOnce = useRef(false);

  return (
    <SceneErrorBoundary onError={onError}>
      <Canvas
        dpr={tier === "low" ? 1 : [1, 1.5]}
        frameloop={active ? "always" : "never"}
        camera={{ fov: 32, near: 1, far: 30000, position: [0, 14, 310] }}
        gl={{ antialias: tier === "high", powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 0.58;
          // Sky paints on the first frame — don't wait for the GLB.
          if (!readyOnce.current) {
            readyOnce.current = true;
            onReady();
          }
        }}
      >
        <fog attach="fog" args={["#3b2c33", 900, 6000]} />
        <Sky
          distance={450000}
          sunPosition={sunPosition}
          turbidity={4}
          rayleigh={3.2}
          mieCoefficient={0.008}
          mieDirectionalG={0.9}
        />
        <hemisphereLight args={["#ffd7b5", "#06121f", 0.7]} />
        <directionalLight
          position={[sunPosition.x, 400, sunPosition.z].map((v) => v / 900) as [number, number, number]}
          intensity={2.4}
          color="#ffb07a"
        />
        <directionalLight position={[200, 160, 300]} intensity={0.5} color="#8fb4ff" />

        {/* Ocean and ship load independently so sky shows first. */}
        <Suspense fallback={null}>
          <Ocean tier={tier} />
        </Suspense>
        <Suspense fallback={null}>
          <Ship motion={motion} />
        </Suspense>
        <CameraRig motion={motion} />
      </Canvas>
    </SceneErrorBoundary>
  );
}
