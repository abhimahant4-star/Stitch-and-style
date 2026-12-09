"use client";

/**
 * Hero 3D scene: an ivory-and-gold sewing machine that is actually sewing — the handwheel turns,
 * the needle and take-up lever move in step, and a strip of velvet feeds under the needle with a
 * gold stitch line. A few floating notions (spool, needle, button) complete it. Kept deliberately calm.
 *
 * All geometry is procedural (no model downloads) and memoised once. The parent controls
 * `active` so the render loop stops when the hero is off-screen or the tab is hidden.
 */

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Float, Lightformer, RoundedBox, Sparkles } from "@react-three/drei";
import * as THREE from "three";

type Pointer = { x: number; y: number };

const COLORS = {
  ivory: "#efe6d6",
  gold: "#d4af6a",
  chrome: "#e8e4df",
  walnut: "#4a2a1c",
  burgundy: "#6b1f36",
  velvet: "#7a2340",
  rose: "#c98f91",
  champagne: "#e9d6b0",
};

/** Stitches per second. */
const STITCH_RATE = 1.5;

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
      body: new THREE.MeshPhysicalMaterial({ color: COLORS.ivory, roughness: 0.32, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.12 }),
      gold: new THREE.MeshStandardMaterial({ color: COLORS.gold, roughness: 0.3, metalness: 1, envMapIntensity: 1.4 }),
      chrome: new THREE.MeshStandardMaterial({ color: COLORS.chrome, roughness: 0.2, metalness: 1, envMapIntensity: 1.5 }),
      darkSteel: new THREE.MeshStandardMaterial({ color: "#2a2326", roughness: 0.45, metalness: 0.6 }),
      walnut: new THREE.MeshPhysicalMaterial({ color: COLORS.walnut, roughness: 0.4, clearcoat: 0.8, clearcoatRoughness: 0.25 }),
      badge: new THREE.MeshPhysicalMaterial({ color: COLORS.burgundy, roughness: 0.25, clearcoat: 1 }),
      lightWood: new THREE.MeshStandardMaterial({ color: "#c49a68", roughness: 0.5 }),
      threadLine: new THREE.LineBasicMaterial({ color: "#e2bf7c", transparent: true, opacity: 0.95 }),
      threads: [thread(COLORS.burgundy), thread(COLORS.gold), thread(COLORS.rose), thread(COLORS.champagne)],
    };
  }, []);
}

type Materials = ReturnType<typeof useMaterials>;

/* ---------------------------------- Sewing machine ---------------------------------- */

/** Side profile of the body: flared pillar, long arm with soft shoulders and the needle head. */
function bodyGeometry() {
  const s = new THREE.Shape();
  s.moveTo(1.8, 0);
  s.quadraticCurveTo(1.6, 0.04, 1.6, 0.32);
  s.lineTo(1.6, 1.5);
  s.bezierCurveTo(1.6, 1.94, 1.42, 2.06, 1.05, 2.06);
  s.lineTo(-1.45, 2.1);
  s.bezierCurveTo(-1.82, 2.1, -1.98, 1.96, -1.98, 1.7);
  s.lineTo(-1.98, 0.92);
  s.quadraticCurveTo(-1.98, 0.76, -1.82, 0.76);
  s.lineTo(-1.26, 0.76);
  s.quadraticCurveTo(-1.1, 0.76, -1.1, 0.92);
  s.lineTo(-1.1, 1.12);
  s.bezierCurveTo(-1.1, 1.36, -0.96, 1.42, -0.7, 1.42);
  s.lineTo(0.5, 1.42);
  s.bezierCurveTo(0.84, 1.42, 0.92, 1.28, 0.92, 0.98);
  s.lineTo(0.92, 0.32);
  s.quadraticCurveTo(0.92, 0.04, 0.72, 0);
  s.lineTo(1.8, 0);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.7, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.1, bevelSegments: 8, curveSegments: 40 });
  g.translate(0, 0, -0.35);
  return g;
}

/** Velvet with a fine twill and a dashed gold stitch line down the middle; scrolled to feed the fabric. */
function fabricTexture() {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = COLORS.velvet;
  ctx.fillRect(0, 0, 128, 256);
  ctx.strokeStyle = "rgba(255,255,255,0.05)";
  ctx.lineWidth = 1;
  for (let i = -256; i < 256; i += 5) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 256, 256);
    ctx.stroke();
  }
  ctx.fillStyle = "rgba(0,0,0,0.18)";
  ctx.fillRect(0, 0, 6, 256);
  ctx.fillRect(122, 0, 6, 256);
  ctx.fillStyle = "#e6c27e";
  for (let y = 0; y < 256; y += 16) ctx.fillRect(62, y + 2, 4, 10); // 16 divides 256: seamless when repeated
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.repeat.set(1, 2.8);
  return tex;
}

/** A strip of fabric lying across the bed, front to back, draping over both edges. */
function fabricGeometry() {
  const g = new THREE.PlaneGeometry(0.78, 2.8, 6, 56);
  g.rotateX(-Math.PI / 2);
  const pos = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const z = pos.getZ(i);
    const over = Math.max(0, Math.abs(z) - 1.02);
    pos.setY(i, -over * 1.35 - over * over * 0.6 + Math.sin(pos.getX(i) * 9 + z * 3) * 0.004);
    pos.setZ(i, Math.sign(z) * (Math.min(Math.abs(z), 1.02) + over * 0.35));
  }
  g.computeVertexNormals();
  return g;
}

const NEEDLE_X = -1.54;

function SewingMachine({ m, pointer }: { m: Materials; pointer: React.RefObject<Pointer> }) {
  const group = useRef<THREE.Group>(null);
  const wheel = useRef<THREE.Group>(null);
  const needle = useRef<THREE.Group>(null);
  const lever = useRef<THREE.Group>(null);
  const phase = useRef(0);

  const body = useMemo(bodyGeometry, []);
  const fabricGeo = useMemo(fabricGeometry, []);
  const fabricTex = useMemo(fabricTexture, []);
  const fabricMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        map: fabricTex,
        roughness: 0.75,
        sheen: 1,
        sheenColor: new THREE.Color("#f2c7cf"),
        sheenRoughness: 0.4,
        side: THREE.DoubleSide,
      }),
    [fabricTex],
  );

  // Thread from the spool through the guide, tension discs and take-up lever down to the needle
  const thread = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(64 * 3), 3));
    return new THREE.Line(geo, m.threadLine);
  }, [m]);
  const threadPts = useMemo(
    () => [
      new THREE.Vector3(0.18, 2.46, 0.12),
      new THREE.Vector3(-0.85, 2.3, 0.38),
      new THREE.Vector3(-1.62, 1.66, 0.56),
      new THREE.Vector3(-1.3, 1.6, 0.66), // take-up lever eye (animated)
      new THREE.Vector3(-1.72, 1.0, 0.52),
      new THREE.Vector3(NEEDLE_X, 0.4, 0.1), // needle eye (animated)
    ],
    [],
  );
  const curve = useMemo(() => new THREE.CatmullRomCurve3(threadPts, false, "centripetal"), [threadPts]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const p = pointer.current ?? { x: 0, y: 0 };
    const dTheta = Math.min(delta, 0.05) * STITCH_RATE * Math.PI * 2;
    phase.current += dTheta;
    const theta = phase.current;
    const up = Math.cos(theta); // 1 = needle at the top of its stroke

    if (group.current) {
      group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, -0.5 + Math.sin(t * 0.2) * 0.06 + p.x * 0.18, 0.04);
      group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, 0.16 + p.y * 0.05, 0.04);
    }
    if (wheel.current) wheel.current.rotation.x = -theta;

    const needleTip = 0.17 + up * 0.14;
    if (needle.current) needle.current.position.y = needleTip;
    const leverY = 1.55 + Math.cos(theta - 0.9) * 0.11;
    if (lever.current) lever.current.position.y = leverY;

    // Feed the fabric only while the needle is out of it, one dash per stitch
    fabricTex.offset.y += (16 / 256 / 2) * Math.max(0, up) * dTheta;

    threadPts[3]!.y = leverY;
    threadPts[5]!.y = needleTip + 0.24;
    const pos = thread.geometry.attributes.position as THREE.BufferAttribute;
    const pts = curve.getPoints(63);
    for (let i = 0; i < pts.length; i++) pos.setXYZ(i, pts[i]!.x, pts[i]!.y, pts[i]!.z);
    pos.needsUpdate = true;
  });

  return (
    <group ref={group}>
      {/* Walnut plinth and ivory bed */}
      <RoundedBox args={[4.9, 0.14, 2.35]} radius={0.06} smoothness={4} position={[-0.15, -0.4, 0]} material={m.walnut} />
      <RoundedBox args={[4.6, 0.34, 2.1]} radius={0.12} smoothness={5} position={[-0.15, -0.17, 0]} material={m.body} />
      <mesh position={[-0.15, -0.2, 1.056]} material={m.gold}>
        <boxGeometry args={[4.3, 0.022, 0.004]} />
      </mesh>
      {/* Needle plate and feed dogs */}
      <RoundedBox args={[1.25, 0.02, 0.8]} radius={0.01} smoothness={2} position={[NEEDLE_X, 0.005, 0.05]} material={m.chrome} />
      {[-0.08, 0.08].map((x) => (
        <mesh key={x} position={[NEEDLE_X + x, 0.012, 0.05]} material={m.darkSteel}>
          <boxGeometry args={[0.04, 0.01, 0.34]} />
        </mesh>
      ))}

      {/* Body */}
      <mesh geometry={body} material={m.body} />
      {/* Gold pinstripes along the arm, and the badge */}
      {[1.93, 1.88].map((y, i) => (
        <mesh key={y} position={[-0.25, y, 0.472]} material={m.gold}>
          <boxGeometry args={[2.6, i === 0 ? 0.022 : 0.008, 0.004]} />
        </mesh>
      ))}
      <group position={[0.2, 1.67, 0.47]}>
        <mesh scale={[1.7, 1, 1]} rotation={[Math.PI / 2, 0, 0]} material={m.gold}>
          <cylinderGeometry args={[0.13, 0.13, 0.012, 48]} />
        </mesh>
        <mesh scale={[1.7, 1, 1]} position={[0, 0, 0.007]} rotation={[Math.PI / 2, 0, 0]} material={m.badge}>
          <cylinderGeometry args={[0.11, 0.11, 0.012, 48]} />
        </mesh>
      </group>
      {/* Stitch-length dial and reverse lever on the pillar */}
      <mesh position={[1.25, 0.95, 0.48]} rotation={[Math.PI / 2, 0, 0]} material={m.gold}>
        <cylinderGeometry args={[0.17, 0.17, 0.05, 40]} />
      </mesh>
      <mesh position={[1.25, 0.95, 0.51]} rotation={[Math.PI / 2, 0, 0]} material={m.body}>
        <cylinderGeometry args={[0.07, 0.07, 0.04, 24]} />
      </mesh>
      <RoundedBox args={[0.08, 0.26, 0.05]} radius={0.02} position={[1.25, 0.5, 0.49]} material={m.chrome} />

      {/* Tension discs and knob on the head */}
      <group position={[-1.62, 1.66, 0.48]} rotation={[Math.PI / 2, 0, 0]}>
        <mesh position={[0, -0.03, 0]} material={m.chrome}>
          <cylinderGeometry args={[0.085, 0.085, 0.015, 32]} />
        </mesh>
        <mesh position={[0, -0.06, 0]} material={m.chrome}>
          <cylinderGeometry args={[0.085, 0.085, 0.015, 32]} />
        </mesh>
        <mesh position={[0, -0.11, 0]} material={m.gold}>
          <cylinderGeometry args={[0.06, 0.06, 0.07, 24]} />
        </mesh>
      </group>
      {/* Take-up lever slot and lever */}
      <mesh position={[-1.3, 1.55, 0.471]} material={m.darkSteel}>
        <boxGeometry args={[0.05, 0.36, 0.004]} />
      </mesh>
      <group ref={lever} position={[-1.3, 1.55, 0.47]}>
        <mesh position={[0, 0, 0.08]} rotation={[Math.PI / 2, 0, 0]} material={m.chrome}>
          <cylinderGeometry args={[0.02, 0.02, 0.18, 10]} />
        </mesh>
        <mesh position={[0, 0, 0.18]} material={m.chrome}>
          <torusGeometry args={[0.03, 0.01, 8, 20]} />
        </mesh>
      </group>

      {/* Handwheel on the right */}
      <group ref={wheel} position={[1.84, 1.5, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2]} material={m.body}>
          <cylinderGeometry args={[0.5, 0.5, 0.16, 64]} />
        </mesh>
        <mesh rotation={[0, Math.PI / 2, 0]} material={m.gold}>
          <torusGeometry args={[0.5, 0.025, 12, 64]} />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 2]} position={[0.085, 0, 0]} material={m.badge}>
          <cylinderGeometry args={[0.4, 0.4, 0.02, 64]} />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 2]} position={[0.1, 0, 0]} material={m.gold}>
          <cylinderGeometry args={[0.1, 0.1, 0.04, 32]} />
        </mesh>
        {[0, 1, 2, 3, 4].map((i) => {
          const a = (i / 5) * Math.PI * 2;
          return (
            <mesh key={i} position={[0.1, Math.cos(a) * 0.25, Math.sin(a) * 0.25]} rotation={[a, 0, 0]} material={m.gold}>
              <boxGeometry args={[0.02, 0.3, 0.05]} />
            </mesh>
          );
        })}
      </group>

      {/* Spool pins with thread on top of the arm */}
      {[0.3, 1.0].map((x, i) => (
        <group key={x} position={[x, 2.2, 0]}>
          <mesh position={[0, 0.2, 0]} material={m.chrome}>
            <cylinderGeometry args={[0.016, 0.016, 0.42, 8]} />
          </mesh>
          <Spool m={m} threadIndex={i === 0 ? 1 : 0} scale={0.6} position={[0, 0.16, 0]} />
        </group>
      ))}
      <primitive object={thread} />

      {/* Presser bar and foot */}
      <mesh position={[NEEDLE_X, 0.42, -0.12]} material={m.chrome}>
        <cylinderGeometry args={[0.028, 0.028, 0.7, 12]} />
      </mesh>
      <RoundedBox args={[0.3, 0.035, 0.24]} radius={0.012} position={[NEEDLE_X, 0.05, -0.02]} material={m.chrome} />

      {/* Needle bar, clamp and needle — tip at the group's origin */}
      <group ref={needle} position={[NEEDLE_X, 0.3, 0.06]}>
        <mesh position={[0, 0.14, 0]} material={m.chrome}>
          <cylinderGeometry args={[0.007, 0.0015, 0.28, 8]} />
        </mesh>
        <mesh position={[0, 0.32, 0]} material={m.chrome}>
          <cylinderGeometry args={[0.03, 0.03, 0.08, 12]} />
        </mesh>
        <mesh position={[0, 0.66, 0]} material={m.chrome}>
          <cylinderGeometry args={[0.032, 0.032, 0.6, 12]} />
        </mesh>
      </group>

      {/* Velvet feeding under the needle */}
      <mesh geometry={fabricGeo} material={fabricMat} position={[NEEDLE_X, 0.022, 0.05]} />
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

/* ---------------------------------- Ground shadow ---------------------------------- */

/**
 * A soft, pre-drawn shadow under the machine. Replaces drei's ContactShadows, whose render-to-texture
 * blur fails on some integrated GPUs (e.g. Intel on Windows laptops) and then shows up as a solid
 * dark rectangle. A radial-gradient texture looks the same and works everywhere.
 */
function SoftShadow({ position, width, depth }: { position: [number, number, number]; width: number; depth: number }) {
  const texture = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d")!;
    const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, "rgba(13,2,6,0.62)");
    g.addColorStop(0.45, "rgba(13,2,6,0.34)");
    g.addColorStop(1, "rgba(13,2,6,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <mesh position={position} rotation-x={-Math.PI / 2} renderOrder={-1}>
      <planeGeometry args={[width, depth]} />
      <meshBasicMaterial map={texture} transparent depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

/* ---------------------------------- Composition ---------------------------------- */

export type HeroLayout = "backdrop" | "inline";

function Lights() {
  return (
    <>
      <ambientLight intensity={0.45} />
      <directionalLight position={[-3, 6, 6]} intensity={1.8} color="#fff4e6" />
      <spotLight position={[6, 4, 3]} angle={0.55} penumbra={1} intensity={28} color="#f0d4a0" />
      {/* Rim light so the machine separates from the dark backdrop */}
      <directionalLight position={[2, 3, -6]} intensity={1.4} color="#f2c7cf" />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={3} position={[0, 4, 4]} scale={[8, 2, 1]} color="#fff3e0" />
        <Lightformer form="rect" intensity={2} position={[-5, 0, 2]} rotation-y={Math.PI / 2} scale={[4, 4, 1]} color="#f4dcc0" />
        <Lightformer form="rect" intensity={1.6} position={[0, 0, 9]} scale={[14, 8, 1]} color="#f6e7d0" />
        <Lightformer form="ring" intensity={2} position={[5, 1, 0]} rotation-y={-Math.PI / 2} scale={3} color="#e9c98a" />
      </Environment>
    </>
  );
}

/**
 * Phones, tablets and narrow laptops: the machine gets its own box in the hero and is
 * centred and scaled to fit that box, whatever its size.
 */
function InlineComposition({ pointer }: { pointer: React.RefObject<Pointer> }) {
  const m = useMaterials();
  const buttonGeo = useButtonGeometry();
  const { viewport } = useThree();
  const rig = useRef<THREE.Group>(null);

  // The machine is ~4.4 units wide and ~3 tall at scale 1 (its middle sits ~1.1 above its origin)
  const machineScale = Math.min(0.75, (viewport.width * 0.84) / 4.4, (viewport.height * 0.78) / 3);
  const machineX = 0.08 * machineScale;
  const machineY = -1.1 * machineScale - viewport.height * 0.02;
  const halfW = viewport.width / 2;
  const halfH = viewport.height / 2;

  useFrame(() => {
    const p = pointer.current ?? { x: 0, y: 0 };
    if (rig.current) {
      rig.current.rotation.y = THREE.MathUtils.lerp(rig.current.rotation.y, p.x * 0.12, 0.05);
      rig.current.rotation.x = THREE.MathUtils.lerp(rig.current.rotation.x, p.y * 0.05, 0.05);
    }
  });

  return (
    <>
      <Lights />
      <group ref={rig}>
        <group position={[machineX, machineY, 0.4]} scale={machineScale}>
          <SewingMachine m={m} pointer={pointer} />
        </group>
        <SoftShadow position={[machineX - 0.1, machineY - 0.49 * machineScale, 0.4]} width={4.2 * machineScale * 1.6} depth={1.9 * machineScale * 1.6} />
      </group>
      <Float speed={1.1} rotationIntensity={0.5} floatIntensity={0.5}>
        <Spool m={m} threadIndex={0} position={[-halfW * 0.78, halfH * 0.62, -1]} rotation={[0.4, 0.2, 0.5]} scale={0.32 + machineScale * 0.25} />
      </Float>
      <Float speed={1} rotationIntensity={1} floatIntensity={0.5}>
        <mesh geometry={buttonGeo} material={m.gold} position={[halfW * 0.8, -halfH * 0.55, 0.6]} rotation={[0.4, -0.6, 0]} scale={0.35 + machineScale * 0.3} />
      </Float>
      <Sparkles count={10} scale={[viewport.width, viewport.height, 2]} size={2} speed={0.25} opacity={0.5} color="#e9c98a" />
    </>
  );
}

function Composition({ pointer }: { pointer: React.RefObject<Pointer> }) {
  const m = useMaterials();
  const buttonGeo = useButtonGeometry();
  const { viewport, size } = useThree();
  const rig = useRef<THREE.Group>(null);

  const showMachine = size.width >= 1200 && size.width / size.height > 1.3;
  const right = viewport.width / 2;
  const machineX = right - 2.45;
  // The hero can be taller than the window, so place the machine against what is actually on screen:
  // its middle sits at ~52% of the visible height, and it never takes more than ~46% of that height.
  const unitsPerPx = viewport.height / size.height;
  const visiblePx = Math.min(typeof window === "undefined" ? size.height : window.innerHeight, size.height);
  const machineScale = Math.min(0.6, (0.46 * visiblePx * unitsPerPx) / 3);
  const machineY = viewport.height / 2 - visiblePx * 0.52 * unitsPerPx - 1.1 * machineScale;

  useFrame(() => {
    const p = pointer.current ?? { x: 0, y: 0 };
    if (rig.current) {
      rig.current.position.x = THREE.MathUtils.lerp(rig.current.position.x, p.x * 0.12, 0.05);
      rig.current.position.y = THREE.MathUtils.lerp(rig.current.position.y, -p.y * 0.08, 0.05);
    }
  });

  return (
    <>
      <Lights />

      <group ref={rig}>
        {showMachine && (
          <>
            <group position={[machineX, machineY, 0.4]} scale={machineScale}>
              <SewingMachine m={m} pointer={pointer} />
            </group>
            <SoftShadow position={[machineX - 0.1, machineY - 0.49 * machineScale, 0.4]} width={4.2 * machineScale * 1.6} depth={1.9 * machineScale * 1.6} />
          </>
        )}

        {/* A few floating notions — kept clear of the heading and of the machine */}
        <Float speed={1.1} rotationIntensity={0.5} floatIntensity={0.7}>
          <Spool m={m} threadIndex={0} position={[right - 3.9, 1.95, -1.4]} rotation={[0.4, 0.2, 0.5]} scale={0.6} />
        </Float>
        <Float speed={1} rotationIntensity={0.5} floatIntensity={0.7}>
          <Spool m={m} threadIndex={3} position={[right - 4.3, -2.0, -1.6]} rotation={[-0.3, 0, -0.6]} scale={0.6} />
        </Float>
        <Float speed={1.2} rotationIntensity={0.35} floatIntensity={0.8}>
          <Needle m={m} position={[right - 0.75, 1.8, 0]} rotation={[0.2, 0.3, -0.9]} scale={0.85} />
        </Float>
        <Float speed={1} rotationIntensity={1} floatIntensity={0.8}>
          <mesh geometry={buttonGeo} material={m.gold} position={[right - 0.45, -1.95, 0.8]} rotation={[0.4, -0.6, 0]} scale={0.7} />
        </Float>
      </group>

      <Sparkles count={16} scale={[viewport.width, viewport.height, 3]} size={2.2} speed={0.25} opacity={0.5} color="#e9c98a" />
    </>
  );
}

export default function HeroScene({ active, layout = "backdrop", still = false }: { active: boolean; layout?: HeroLayout; still?: boolean }) {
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
      // "demand" draws a still frame (reduced motion, or off-screen) without running a render loop
      frameloop={active && !still ? "always" : "demand"}
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 9], fov: 32 }}
      gl={{ antialias: true, powerPreference: layout === "inline" ? "default" : "high-performance", alpha: true }}
      style={{ pointerEvents: "none" }}
      aria-hidden
    >
      {layout === "inline" ? <InlineComposition pointer={pointer} /> : <Composition pointer={pointer} />}
    </Canvas>
  );
}
