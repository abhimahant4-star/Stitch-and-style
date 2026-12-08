"use client";

/**
 * Hero 3D scene: a lacquered vintage sewing machine with a few floating thread spools,
 * a golden needle and a sewing button. Kept deliberately minimal.
 *
 * All geometry is procedural (no model downloads) and memoised once. The parent controls
 * `active` so the render loop stops when the hero is off-screen or the tab is hidden.
 */

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Float, Lightformer, RoundedBox, Sparkles } from "@react-three/drei";
import * as THREE from "three";

type Pointer = { x: number; y: number };

const COLORS = {
  lacquer: "#2b0a15",
  gold: "#d4af6a",
  chrome: "#e8e4df",
  wood: "#5a3422",
  burgundy: "#6b1f36",
  rose: "#c98f91",
  champagne: "#e9d6b0",
  pearl: "#f6efe6",
};

/* ---------------------------------- Shared materials ---------------------------------- */

function useMaterials() {
  return useMemo(() => {
    const stripes = document.createElement("canvas");
    stripes.width = 4;
    stripes.height = 64;
    const ctx = stripes.getContext("2d")!;
    for (let y = 0; y < 64; y++) {
      const v = y % 2 === 0 ? 200 : 120;
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(0, y, 4, 1);
    }
    const threadBump = new THREE.CanvasTexture(stripes);
    threadBump.wrapS = threadBump.wrapT = THREE.RepeatWrapping;
    threadBump.repeat.set(1, 3);

    const thread = (color: string) =>
      new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.05, bumpMap: threadBump, bumpScale: 1.5 });

    return {
      lacquer: new THREE.MeshPhysicalMaterial({ color: COLORS.lacquer, roughness: 0.22, metalness: 0.35, clearcoat: 1, clearcoatRoughness: 0.08 }),
      gold: new THREE.MeshStandardMaterial({ color: COLORS.gold, roughness: 0.22, metalness: 1 }),
      chrome: new THREE.MeshStandardMaterial({ color: COLORS.chrome, roughness: 0.12, metalness: 1 }),
      wood: new THREE.MeshPhysicalMaterial({ color: COLORS.wood, roughness: 0.38, clearcoat: 0.7, clearcoatRoughness: 0.2 }),
      lightWood: new THREE.MeshStandardMaterial({ color: "#b98a5a", roughness: 0.5 }),
      pearl: new THREE.MeshPhysicalMaterial({ color: COLORS.pearl, roughness: 0.18, iridescence: 1, iridescenceIOR: 1.5, clearcoat: 1 }),
      threads: [thread(COLORS.burgundy), thread(COLORS.gold), thread(COLORS.rose), thread(COLORS.champagne)],
      satin: (color: string) =>
        new THREE.MeshPhysicalMaterial({ color, roughness: 0.45, sheen: 1, sheenColor: new THREE.Color("#f4ead6"), sheenRoughness: 0.35, side: THREE.DoubleSide }),
    };
  }, []);
}

type Materials = ReturnType<typeof useMaterials>;

/* ---------------------------------- Sewing machine ---------------------------------- */

function machineArmGeometry() {
  const s = new THREE.Shape();
  s.moveTo(1.5, 0);
  s.lineTo(1.5, 1.55);
  s.quadraticCurveTo(1.5, 2.05, 1.0, 2.05);
  s.lineTo(-1.35, 2.05);
  s.quadraticCurveTo(-1.75, 2.05, -1.75, 1.7);
  s.lineTo(-1.75, 0.78);
  s.quadraticCurveTo(-1.75, 0.6, -1.57, 0.6);
  s.lineTo(-1.12, 0.6);
  s.quadraticCurveTo(-0.95, 0.6, -0.95, 0.78);
  s.lineTo(-0.95, 1.28);
  s.quadraticCurveTo(-0.95, 1.45, -0.78, 1.45);
  s.lineTo(0.72, 1.45);
  s.quadraticCurveTo(0.9, 1.45, 0.9, 1.25);
  s.lineTo(0.9, 0);
  s.lineTo(1.5, 0);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.72, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.06, bevelSegments: 5, curveSegments: 28 });
  g.translate(0, 0, -0.36);
  return g;
}

function SewingMachine({ m, pointer }: { m: Materials; pointer: React.RefObject<Pointer> }) {
  const group = useRef<THREE.Group>(null);
  const wheel = useRef<THREE.Group>(null);
  const needleBar = useRef<THREE.Group>(null);
  const fabric = useRef<THREE.Mesh>(null);

  const arm = useMemo(machineArmGeometry, []);
  const threadPath = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.35, 2.42, 0),
      new THREE.Vector3(-0.3, 2.3, 0.3),
      new THREE.Vector3(-1.2, 2.12, 0.46),
      new THREE.Vector3(-1.55, 1.75, 0.47),
      new THREE.Vector3(-1.45, 1.1, 0.47),
      new THREE.Vector3(-1.4, 0.55, 0.42),
    ]);
    return new THREE.TubeGeometry(curve, 80, 0.009, 6, false);
  }, []);
  const fabricGeo = useMemo(() => new THREE.PlaneGeometry(1.9, 1.3, 24, 16), []);
  const fabricBase = useMemo(() => Float32Array.from(fabricGeo.attributes.position.array), [fabricGeo]);
  const satin = useMemo(() => m.satin(COLORS.rose), [m]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const p = pointer.current ?? { x: 0, y: 0 };
    if (group.current) {
      group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, -0.55 + Math.sin(t * 0.25) * 0.12 + p.x * 0.3, 0.04);
      group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, 0.12 + p.y * 0.08, 0.04);
    }
    if (wheel.current) wheel.current.rotation.x -= delta * 1.6;
    if (needleBar.current) needleBar.current.position.y = Math.sin(t * 3.2) * 0.09;
    // Gentle ripple of the fabric resting on the bed
    if (fabric.current) {
      const pos = fabricGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) {
        const x = fabricBase[i * 3]!;
        const y = fabricBase[i * 3 + 1]!;
        pos.setZ(i, Math.sin(x * 3 + t * 1.2) * 0.025 + Math.cos(y * 4 + t) * 0.015 + Math.max(0, -x - 0.6) * 0.12);
      }
      pos.needsUpdate = true;
      fabricGeo.computeVertexNormals();
    }
  });

  return (
    <group ref={group}>
      {/* Bed */}
      <RoundedBox args={[4.3, 0.3, 1.95]} radius={0.07} smoothness={4} position={[-0.15, -0.15, 0]} material={m.wood} />
      <mesh position={[-1.35, 0.005, 0.15]} material={m.chrome}>
        <boxGeometry args={[0.7, 0.02, 0.55]} />
      </mesh>
      {/* Arm, pillar and head */}
      <mesh geometry={arm} material={m.lacquer} castShadow />
      {/* Gold decorative band and emblem */}
      <mesh position={[-0.05, 1.76, 0.445]} material={m.gold}>
        <boxGeometry args={[1.9, 0.035, 0.01]} />
      </mesh>
      <mesh position={[-0.05, 1.68, 0.445]} material={m.gold}>
        <boxGeometry args={[1.9, 0.012, 0.01]} />
      </mesh>
      <mesh position={[1.2, 0.9, 0.445]} rotation={[Math.PI / 2, 0, 0]} material={m.gold}>
        <cylinderGeometry args={[0.16, 0.16, 0.02, 40]} />
      </mesh>
      {/* Chrome face plate on the head */}
      <mesh position={[-1.85, 1.3, 0]} material={m.chrome}>
        <boxGeometry args={[0.04, 1.0, 0.6]} />
      </mesh>
      {/* Tension knob */}
      <mesh position={[-1.4, 1.55, 0.47]} rotation={[Math.PI / 2, 0, 0]} material={m.gold}>
        <cylinderGeometry args={[0.07, 0.07, 0.09, 24]} />
      </mesh>
      {/* Handwheel */}
      <group ref={wheel} position={[1.66, 1.55, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2]} material={m.chrome}>
          <cylinderGeometry args={[0.5, 0.5, 0.14, 48]} />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 2]} position={[0.075, 0, 0]} material={m.lacquer}>
          <cylinderGeometry args={[0.36, 0.36, 0.02, 48]} />
        </mesh>
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh key={i} position={[0.08, Math.cos((i / 5) * Math.PI * 2) * 0.22, Math.sin((i / 5) * Math.PI * 2) * 0.22]} rotation={[0, 0, Math.PI / 2]} material={m.gold}>
            <cylinderGeometry args={[0.04, 0.04, 0.02, 16]} />
          </mesh>
        ))}
      </group>
      {/* Spool pins with thread */}
      {[0.35, -0.35].map((x, i) => (
        <group key={x} position={[x, 2.13, 0]}>
          <mesh position={[0, 0.2, 0]} material={m.chrome}>
            <cylinderGeometry args={[0.018, 0.018, 0.4, 8]} />
          </mesh>
          <Spool m={m} threadIndex={i === 0 ? 0 : 1} scale={0.75} position={[0, 0.17, 0]} />
        </group>
      ))}
      <mesh geometry={threadPath} material={m.gold} />
      {/* Needle bar, needle and presser foot */}
      <group ref={needleBar} position={[-1.4, 0, 0.3]}>
        <mesh position={[0, 0.78, 0]} material={m.chrome}>
          <cylinderGeometry args={[0.035, 0.035, 0.35, 12]} />
        </mesh>
        <mesh position={[0, 0.48, 0]} material={m.chrome}>
          <cylinderGeometry args={[0.008, 0.002, 0.28, 8]} />
        </mesh>
      </group>
      <mesh position={[-1.25, 0.08, 0.3]} material={m.chrome}>
        <boxGeometry args={[0.28, 0.04, 0.16]} />
      </mesh>
      {/* Satin fabric under the needle */}
      <mesh ref={fabric} geometry={fabricGeo} material={satin} position={[-1.15, 0.03, 0.15]} rotation={[-Math.PI / 2, 0, 0.15]} />
    </group>
  );
}

/* ---------------------------------- Floating elements ---------------------------------- */

function Spool({ m, threadIndex, ...props }: { m: Materials; threadIndex: number } & React.ComponentProps<"group">) {
  return (
    <group {...props}>
      <mesh position={[0, 0.2, 0]} material={m.lightWood}>
        <cylinderGeometry args={[0.22, 0.24, 0.05, 32]} />
      </mesh>
      <mesh material={m.threads[threadIndex % m.threads.length]}>
        <cylinderGeometry args={[0.19, 0.19, 0.36, 40]} />
      </mesh>
      <mesh position={[0, -0.2, 0]} material={m.lightWood}>
        <cylinderGeometry args={[0.24, 0.22, 0.05, 32]} />
      </mesh>
    </group>
  );
}

function Needle({ m, ...props }: { m: Materials } & React.ComponentProps<"group">) {
  return (
    <group {...props}>
      <mesh material={m.gold}>
        <cylinderGeometry args={[0.014, 0.014, 1.1, 12]} />
      </mesh>
      <mesh position={[0, -0.6, 0]} material={m.gold}>
        <coneGeometry args={[0.014, 0.12, 12]} />
      </mesh>
      <mesh position={[0, 0.5, 0]} scale={[1, 2.2, 1]} material={m.gold}>
        <torusGeometry args={[0.018, 0.006, 8, 20]} />
      </mesh>
    </group>
  );
}

function useButtonGeometry() {
  return useMemo(() => {
    const s = new THREE.Shape();
    s.absarc(0, 0, 0.22, 0, Math.PI * 2, false);
    for (const [x, y] of [
      [0.06, 0.06],
      [-0.06, 0.06],
      [0.06, -0.06],
      [-0.06, -0.06],
    ]) {
      const h = new THREE.Path();
      h.absarc(x!, y!, 0.03, 0, Math.PI * 2, true);
      s.holes.push(h);
    }
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 4, curveSegments: 32 });
    g.center();
    return g;
  }, []);
}

/* ---------------------------------- Composition ---------------------------------- */

function Composition({ pointer }: { pointer: React.RefObject<Pointer> }) {
  const m = useMaterials();
  const buttonGeo = useButtonGeometry();
  const { viewport, size } = useThree();
  const rig = useRef<THREE.Group>(null);

  const showMachine = size.width >= 1200 && size.width / size.height > 1.3;
  const right = viewport.width / 2;
  const machineX = right - 1.75;

  useFrame(() => {
    const p = pointer.current ?? { x: 0, y: 0 };
    if (rig.current) {
      rig.current.position.x = THREE.MathUtils.lerp(rig.current.position.x, p.x * 0.18, 0.05);
      rig.current.position.y = THREE.MathUtils.lerp(rig.current.position.y, -p.y * 0.12, 0.05);
    }
  });

  return (
    <>
      <ambientLight intensity={0.35} />
      <directionalLight position={[-4, 6, 5]} intensity={1.6} color="#fff4e6" />
      <spotLight position={[6, 3, 2]} angle={0.5} penumbra={1} intensity={30} color="#e9c98a" />
      <pointLight position={[-6, -2, 3]} intensity={8} color="#c98f91" />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={3} position={[0, 4, 4]} scale={[8, 2, 1]} color="#fff3e0" />
        <Lightformer form="rect" intensity={2} position={[-5, 0, 2]} rotation-y={Math.PI / 2} scale={[4, 4, 1]} color="#f4dcc0" />
        <Lightformer form="ring" intensity={2} position={[5, 1, 0]} rotation-y={-Math.PI / 2} scale={3} color="#e9c98a" />
      </Environment>

      <group ref={rig}>
        {showMachine && (
          <Float speed={1.2} rotationIntensity={0.15} floatIntensity={0.35} floatingRange={[-0.05, 0.08]}>
            <group position={[machineX, -0.55, 0.4]} scale={0.72}>
              <SewingMachine m={m} pointer={pointer} />
            </group>
          </Float>
        )}
        {showMachine && <ContactShadows position={[machineX - 0.1, -0.86, 0.4]} opacity={0.4} scale={5} blur={2.6} far={2} resolution={256} color="#12030a" />}

        {/* A few floating sewing elements — kept to the right so they never sit behind the heading */}
        <Float speed={1.2} rotationIntensity={0.6} floatIntensity={0.9}>
          <Spool m={m} threadIndex={0} position={[right - 0.9, 1.7, -0.6]} rotation={[0.4, 0.2, 0.5]} />
        </Float>
        <Float speed={1} rotationIntensity={0.6} floatIntensity={0.8}>
          <Spool m={m} threadIndex={3} position={[right - 4.2, -1.9, -1.4]} rotation={[-0.3, 0, -0.6]} scale={0.75} />
        </Float>
        <Float speed={1.3} rotationIntensity={0.4} floatIntensity={1}>
          <Needle m={m} position={[right - 3.3, 1.7, 0.2]} rotation={[0.2, 0.3, -0.9]} />
        </Float>
        <Float speed={1} rotationIntensity={1.2} floatIntensity={0.9}>
          <mesh geometry={buttonGeo} material={m.gold} position={[right - 0.6, -1.5, 1]} rotation={[0.4, -0.6, 0]} scale={0.8} />
        </Float>
      </group>

      <Sparkles count={18} scale={[viewport.width, viewport.height, 3]} size={2.2} speed={0.25} opacity={0.55} color="#e9c98a" />
    </>
  );
}

export default function HeroScene({ active }: { active: boolean }) {
  const pointer = useRef<Pointer>({ x: 0, y: 0 });

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current = { x: (e.clientX / window.innerWidth) * 2 - 1, y: (e.clientY / window.innerHeight) * 2 - 1 };
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 9], fov: 32 }}
      gl={{ antialias: true, powerPreference: "high-performance", alpha: true }}
      style={{ pointerEvents: "none" }}
      aria-hidden
    >
      <Composition pointer={pointer} />
    </Canvas>
  );
}
