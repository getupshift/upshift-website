"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { createUpMarkGeometries } from "./UpArrowGeometry";

const clamp = (v: number, min = 0, max = 1) => Math.max(min, Math.min(max, v));
const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = clamp((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

interface SceneProps {
  progressRef: React.MutableRefObject<number>;
  simplified?: boolean;
  mobile?: boolean;
  active?: boolean;
  onContextLost?: () => void;
}

function seeded(i: number, offset: number) {
  const x = Math.sin(i * 127.1 + offset * 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

/**
 * 1. Websites Sculpture — Beveled browser window with header bar, hero block & CTA tile.
 */
function WebsiteSculpture() {
  return (
    <group>
      <mesh>
        <boxGeometry args={[1.08, 0.72, 0.06]} />
        <meshStandardMaterial color="#181d1a" metalness={0.82} roughness={0.28} />
      </mesh>
      <mesh position={[0, 0.28, 0.036]}>
        <boxGeometry args={[1.02, 0.1, 0.016]} />
        <meshStandardMaterial color="#2a312c" metalness={0.75} roughness={0.3} />
      </mesh>
      {[-0.4, -0.32, -0.24].map((x, i) => (
        <mesh key={i} position={[x, 0.28, 0.05]}>
          <sphereGeometry args={[0.022, 10, 10]} />
          <meshStandardMaterial
            color={i === 0 ? "#d1f033" : "#7e8780"}
            emissive={i === 0 ? "#9cb812" : "#000000"}
            emissiveIntensity={i === 0 ? 0.9 : 0}
          />
        </mesh>
      ))}
      <mesh position={[-0.18, 0.06, 0.04]}>
        <boxGeometry args={[0.56, 0.08, 0.018]} />
        <meshStandardMaterial color="#f0f4ef" roughness={0.25} />
      </mesh>
      <mesh position={[-0.24, -0.07, 0.04]}>
        <boxGeometry args={[0.44, 0.04, 0.014]} />
        <meshStandardMaterial color="#7d867f" roughness={0.3} />
      </mesh>
      <mesh position={[-0.3, -0.2, 0.045]}>
        <boxGeometry args={[0.3, 0.085, 0.024]} />
        <meshStandardMaterial
          color="#d1f033"
          emissive="#a8c918"
          emissiveIntensity={0.85}
          roughness={0.22}
        />
      </mesh>
      <mesh position={[0.3, -0.04, 0.04]}>
        <boxGeometry args={[0.32, 0.42, 0.022]} />
        <meshStandardMaterial color="#2c352f" metalness={0.65} roughness={0.25} />
      </mesh>
    </group>
  );
}

/**
 * 2. Search Visibility (SEO, GEO & AEO) — Magnifying lens ring + rising growth signal bars.
 */
function SearchSculpture() {
  return (
    <group>
      <mesh position={[-0.08, 0.08, 0]}>
        <torusGeometry args={[0.38, 0.048, 12, 36]} />
        <meshStandardMaterial color="#e4eae5" metalness={0.88} roughness={0.2} />
      </mesh>
      <mesh position={[-0.08, 0.08, -0.01]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.33, 0.33, 0.03, 28]} />
        <meshStandardMaterial color="#121714" metalness={0.6} roughness={0.2} />
      </mesh>
      {[
        { x: -0.22, h: 0.14, y: -0.04, active: false },
        { x: -0.08, h: 0.26, y: 0.02, active: false },
        { x: 0.06, h: 0.38, y: 0.08, active: true },
      ].map((b, i) => (
        <mesh key={i} position={[b.x, b.y, 0.035]}>
          <boxGeometry args={[0.085, b.h, 0.04]} />
          <meshStandardMaterial
            color={b.active ? "#d1f033" : "#9aa39c"}
            emissive={b.active ? "#a8c918" : "#000000"}
            emissiveIntensity={b.active ? 1.1 : 0}
            roughness={0.22}
          />
        </mesh>
      ))}
      <mesh position={[0.28, -0.28, 0]} rotation={[0, 0, Math.PI / 4]}>
        <cylinderGeometry args={[0.042, 0.052, 0.42, 12]} />
        <meshStandardMaterial
          color="#d1f033"
          emissive="#8fad0f"
          emissiveIntensity={0.5}
          metalness={0.45}
          roughness={0.25}
        />
      </mesh>
    </group>
  );
}

/**
 * 3. Branding & Identity — Fanned tactile swatch cards + geometric emblem.
 */
function BrandingSculpture() {
  return (
    <group>
      <mesh position={[-0.18, -0.02, -0.09]} rotation={[0, 0, 0.26]}>
        <boxGeometry args={[0.52, 0.72, 0.035]} />
        <meshStandardMaterial color="#1f2521" metalness={0.78} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0, 0]} rotation={[0, 0, 0.02]}>
        <boxGeometry args={[0.52, 0.72, 0.035]} />
        <meshStandardMaterial color="#dbe2dc" metalness={0.62} roughness={0.24} />
      </mesh>
      <mesh position={[0.2, -0.03, 0.085]} rotation={[0, 0, -0.24]}>
        <boxGeometry args={[0.52, 0.72, 0.035]} />
        <meshStandardMaterial
          color="#d1f033"
          emissive="#8fad0f"
          emissiveIntensity={0.45}
          metalness={0.35}
          roughness={0.2}
        />
      </mesh>
      <mesh position={[0.24, 0.14, 0.12]} rotation={[0, 0, -0.24]}>
        <octahedronGeometry args={[0.1, 0]} />
        <meshStandardMaterial color="#0b0e0b" metalness={0.85} roughness={0.2} />
      </mesh>
    </group>
  );
}

/**
 * 4. AI Automation — Linked tri-node workflow graph with glowing trigger conduits.
 */
function AutomationSculpture() {
  return (
    <group>
      <mesh position={[-0.36, 0, 0]}>
        <octahedronGeometry args={[0.19, 0]} />
        <meshStandardMaterial
          color="#d1f033"
          emissive="#b3d61a"
          emissiveIntensity={1.1}
          metalness={0.3}
          roughness={0.2}
        />
      </mesh>
      <mesh position={[0.32, 0.24, 0]}>
        <octahedronGeometry args={[0.15, 0]} />
        <meshStandardMaterial color="#e8ede9" metalness={0.85} roughness={0.2} />
      </mesh>
      <mesh position={[0.32, -0.24, 0]}>
        <boxGeometry args={[0.24, 0.24, 0.24]} />
        <meshStandardMaterial color="#272e29" metalness={0.88} roughness={0.22} />
      </mesh>
      <mesh position={[-0.02, 0.12, 0]} rotation={[0, 0, -1.23]}>
        <cylinderGeometry args={[0.024, 0.024, 0.68, 8]} />
        <meshStandardMaterial color="#d1f033" emissive="#9cb812" emissiveIntensity={0.8} />
      </mesh>
      <mesh position={[-0.02, -0.12, 0]} rotation={[0, 0, 1.23]}>
        <cylinderGeometry args={[0.024, 0.024, 0.68, 8]} />
        <meshStandardMaterial color="#8d968f" metalness={0.8} roughness={0.25} />
      </mesh>
      <mesh position={[0.32, 0, 0]}>
        <cylinderGeometry args={[0.018, 0.018, 0.42, 8]} />
        <meshStandardMaterial color="#d1f033" emissive="#9cb812" emissiveIntensity={0.65} />
      </mesh>
    </group>
  );
}

/**
 * 5. Business Systems (CRM & ERP) — Stacked 3-tier unified database & analytics panel.
 */
function SystemsSculpture() {
  return (
    <group>
      {[-0.26, 0, 0.26].map((y, idx) => (
        <group key={y} position={[-0.22, y, 0]}>
          <mesh>
            <cylinderGeometry args={[0.28, 0.28, 0.16, 24]} />
            <meshStandardMaterial
              color={idx === 2 ? "#2b332d" : "#181d1a"}
              metalness={0.86}
              roughness={0.24}
            />
          </mesh>
          <mesh position={[0, 0.082, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.275, 0.014, 8, 28]} />
            <meshStandardMaterial
              color={idx === 2 ? "#d1f033" : "#677069"}
              emissive={idx === 2 ? "#9cb812" : "#000000"}
              emissiveIntensity={idx === 2 ? 0.9 : 0}
            />
          </mesh>
        </group>
      ))}
      <mesh position={[0.32, 0, 0]}>
        <boxGeometry args={[0.42, 0.66, 0.08]} />
        <meshStandardMaterial color="#1a201c" metalness={0.82} roughness={0.26} />
      </mesh>
      {[
        { y: -0.16, w: 0.22, lime: false },
        { y: 0, w: 0.3, lime: false },
        { y: 0.16, w: 0.28, lime: true },
      ].map((row, idx) => (
        <mesh key={idx} position={[0.32 - (0.3 - row.w) / 2, row.y, 0.05]}>
          <boxGeometry args={[row.w, 0.075, 0.02]} />
          <meshStandardMaterial
            color={row.lime ? "#d1f033" : "#d0d7d1"}
            emissive={row.lime ? "#9cb812" : "#000000"}
            emissiveIntensity={row.lime ? 0.9 : 0}
          />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Legacy disconnected clutter items representing Chapter 01 friction.
 */
function LegacyClutter({
  groupRef,
}: {
  groupRef: React.RefObject<THREE.Group | null>;
}) {
  return (
    <group ref={groupRef}>
      {/* 0: Dated tilted browser frame */}
      <group>
        <mesh>
          <boxGeometry args={[1.15, 0.72, 0.06]} />
          <meshStandardMaterial color="#272b28" metalness={0.6} roughness={0.48} />
        </mesh>
        <mesh position={[0, 0.26, 0.04]}>
          <boxGeometry args={[1.06, 0.11, 0.02]} />
          <meshStandardMaterial color="#3c403d" roughness={0.5} />
        </mesh>
        <mesh position={[-0.42, 0.26, 0.058]}>
          <sphereGeometry args={[0.032, 10, 10]} />
          <meshStandardMaterial color="#e06d53" emissive="#c2492e" emissiveIntensity={0.85} />
        </mesh>
        <mesh position={[-0.14, 0.02, 0.04]}>
          <boxGeometry args={[0.66, 0.08, 0.016]} />
          <meshStandardMaterial color="#585e59" roughness={0.55} />
        </mesh>
        <mesh position={[0.1, -0.14, 0.04]}>
          <boxGeometry args={[0.52, 0.08, 0.016]} />
          <meshStandardMaterial color="#454a46" roughness={0.55} />
        </mesh>
      </group>

      {/* 1: Skewed spreadsheet slab */}
      <group>
        <mesh>
          <boxGeometry args={[0.92, 0.66, 0.05]} />
          <meshStandardMaterial color="#202521" metalness={0.55} roughness={0.5} />
        </mesh>
        {[-0.28, 0, 0.28].map((x) =>
          [-0.16, 0.08].map((y) => (
            <mesh key={`${x}-${y}`} position={[x, y, 0.035]}>
              <boxGeometry args={[0.22, 0.16, 0.015]} />
              <meshStandardMaterial color="#4c534e" roughness={0.55} />
            </mesh>
          ))
        )}
      </group>

      {/* 2: Disconnected inbox / message stack */}
      <group>
        {[0, 1, 2].map((i) => (
          <mesh
            key={i}
            position={[i * 0.09 - 0.09, i * 0.08 - 0.08, -i * 0.12]}
            rotation={[0, 0, (i - 1) * 0.12]}
          >
            <boxGeometry args={[0.68, 0.44, 0.04]} />
            <meshStandardMaterial
              color={i === 2 ? "#393f3b" : "#262b28"}
              metalness={0.5}
              roughness={0.52}
            />
          </mesh>
        ))}
        <mesh position={[0.26, 0.24, 0.05]}>
          <sphereGeometry args={[0.075, 12, 12]} />
          <meshStandardMaterial color="#d8923f" emissive="#b56e1d" emissiveIntensity={0.8} />
        </mesh>
      </group>

      {/* 3: Bottleneck slow gear cylinder */}
      <group>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.34, 0.08, 10, 10]} />
          <meshStandardMaterial color="#343a36" metalness={0.78} roughness={0.42} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.16, 0.16, 0.16, 12]} />
          <meshStandardMaterial color="#555c57" metalness={0.75} roughness={0.38} />
        </mesh>
      </group>

      {/* 4: Fragmented misaligned database discs */}
      <group>
        {[
          { y: -0.26, x: -0.1 },
          { y: 0.02, x: 0.12 },
          { y: 0.28, x: -0.05 },
        ].map((d, i) => (
          <mesh key={i} position={[d.x, d.y, 0]} rotation={[0.08 * (i - 1), 0, 0.12 * (i - 1)]}>
            <cylinderGeometry args={[0.34, 0.34, 0.14, 18]} />
            <meshStandardMaterial color="#2a302c" metalness={0.68} roughness={0.44} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

const NODE_COUNT = 54;
const UP_AXIS = new THREE.Vector3(0, 1, 0);

function TransformationScene({
  progressRef,
  simplified = false,
  mobile = false,
}: SceneProps) {
  const { camera, size } = useThree();
  const dampedProgress = useRef(0);
  const pointer = useRef({ x: 0, y: 0 });
  const spokeEnd = useMemo(() => new THREE.Vector3(), []);
  const spokeDir = useMemo(() => new THREE.Vector3(), []);
  const hubPos = useMemo(() => new THREE.Vector3(), []);

  const stageGroupRef = useRef<THREE.Group>(null);
  const legacyGroupRef = useRef<THREE.Group>(null);
  const scannerRef = useRef<THREE.Group>(null);
  const capabilitiesGroupRef = useRef<THREE.Group>(null);
  const hubRef = useRef<THREE.Group>(null);
  const spokeRefs = useRef<Array<THREE.Mesh | null>>([]);
  const pulseRefs = useRef<Array<THREE.Mesh | null>>([]);
  const platformRef = useRef<THREE.Group>(null);
  const ringsRef = useRef<THREE.Group>(null);
  const logoGroupRef = useRef<THREE.Group>(null);
  const arrowMeshRef = useRef<THREE.Mesh>(null);
  const towBeamRef = useRef<THREE.Mesh>(null);
  const towBeamMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const instancedRef = useRef<THREE.InstancedMesh>(null);

  const logoUMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const logoPMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const ringMat1Ref = useRef<THREE.MeshStandardMaterial>(null);
  const ringMat2Ref = useRef<THREE.MeshStandardMaterial>(null);

  const { uGeometry, pGeometry } = useMemo(() => createUpMarkGeometries(), []);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const limeColor = useMemo(() => new THREE.Color("#d1f033"), []);
  const warnColor = useMemo(() => new THREE.Color("#d88f48"), []);
  const slateColor = useMemo(() => new THREE.Color("#69726b"), []);
  const tempColor = useMemo(() => new THREE.Color(), []);

  const legacyConfigs = useMemo(
    () => [
      { base: [-1.15, 0.72, 0.25] as const, exp: [-1.45, 0.85, 1.35] as const, rot: [0.18, -0.35, -0.14] as const },
      { base: [1.18, 0.62, -0.35] as const, exp: [1.4, 0.75, 0.45] as const, rot: [-0.12, 0.4, 0.22] as const },
      { base: [-0.95, -0.82, -0.45] as const, exp: [-1.25, -0.85, -0.45] as const, rot: [0.22, 0.28, 0.16] as const },
      { base: [0.05, 0.08, -0.7] as const, exp: [0, 0.05, -1.25] as const, rot: [0.12, 0.2, 0] as const },
      { base: [1.05, -0.76, 0.35] as const, exp: [1.35, -0.82, -0.95] as const, rot: [-0.15, -0.25, -0.18] as const },
    ],
    []
  );

  const sparkData = useMemo(() => {
    const count = mobile ? 24 : simplified ? 32 : NODE_COUNT;
    const arr = [];
    for (let i = 0; i < count; i++) {
      const a = seeded(i, 1) * Math.PI * 2;
      const r = 1.6 + seeded(i, 2) * 2.5;
      arr.push({
        chaos: new THREE.Vector3(Math.cos(a) * r, (seeded(i, 3) - 0.5) * 3.4, Math.sin(a) * r * 0.65),
        order: new THREE.Vector3(
          Math.cos((i / count) * Math.PI * 2) * 2.75,
          Math.sin((i / count) * Math.PI * 2) * 2.75,
          -0.9
        ),
        phase: seeded(i, 5) * Math.PI * 2,
        isAccent: i % 5 === 0,
        isWarn: i % 7 === 0,
        scale: i % 5 === 0 ? 0.058 : 0.036,
      });
    }
    return arr;
  }, [mobile, simplified]);

  useEffect(() => {
    const mesh = instancedRef.current;
    if (!mesh) return;
    sparkData.forEach((item, i) => {
      tempColor.copy(item.isAccent ? limeColor : item.isWarn ? warnColor : slateColor);
      mesh.setColorAt(i, tempColor);
    });
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [sparkData, limeColor, warnColor, slateColor, tempColor]);

  useEffect(() => {
    return () => {
      uGeometry.dispose();
      pGeometry.dispose();
    };
  }, [uGeometry, pGeometry]);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointer.current.x = (e.clientX / window.innerWidth - 0.5) * 0.32;
      pointer.current.y = (e.clientY / window.innerHeight - 0.5) * 0.2;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  const capAngles = useMemo(
    () => [
      Math.PI / 2,
      Math.PI / 2 - (Math.PI * 2) / 5,
      Math.PI / 2 - (Math.PI * 4) / 5,
      Math.PI / 2 - (Math.PI * 6) / 5,
      Math.PI / 2 - (Math.PI * 8) / 5,
    ],
    []
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();

    dampedProgress.current = THREE.MathUtils.damp(
      dampedProgress.current,
      clamp(progressRef.current),
      11.0,
      dt
    );
    const p = dampedProgress.current;

    const legacyVis = 1 - smoothstep(0.4, 0.5, p);
    const diagnose = smoothstep(0.18, 0.36, p);
    const capEnter = smoothstep(0.39, 0.54, p);
    const ecosystemLock = smoothstep(0.58, 0.72, p);
    const finaleMerge = smoothstep(0.68, 0.78, p);
    const logoReveal = smoothstep(0.7, 0.81, p);
    // Chapter 05 Exit: ONLY the bent shift arrow charges (0.84 -> 0.89), detaches,
    // and climbs cleanly to hoist the entire 05 — The Shift screen via its tow-beam.
    const arrowCharge = smoothstep(0.84, 0.89, p) * (1 - smoothstep(0.89, 0.93, p));
    const launchRaw = smoothstep(0.89, 1.0, p);
    const launchEase = launchRaw * launchRaw * (2.2 - 1.2 * launchRaw);

    const aspect = size.width / Math.max(1, size.height);
    const isDesktopWide = size.width >= 1024 && aspect >= 0.92;
    const isPortrait = aspect < 0.92;

    const camXBase = isPortrait
      ? lerp(0.85, 0.25, diagnose) * (1 - capEnter) +
        lerp(-0.2, 0.04, ecosystemLock) * (1 - finaleMerge)
      : lerp(1.4, 0.4, diagnose) * (1 - capEnter) +
        lerp(-0.35, 0.05, ecosystemLock) * (1 - finaleMerge);
    const camX = camXBase + pointer.current.x * (1 - logoReveal * 0.6);
    const camY =
      lerp(-0.35, 0.25, diagnose) * (1 - ecosystemLock) +
      lerp(2.45, 0.12, finaleMerge) * ecosystemLock -
      pointer.current.y * (1 - logoReveal * 0.6);
    const camZ =
      lerp(7.6, 8.35, Math.max(diagnose, capEnter)) +
      finaleMerge * 0.25;

    camera.position.set(camX, camY, camZ);
    camera.lookAt(0, lerp(0, 0.08, logoReveal), 0);

    if (stageGroupRef.current) {
      if (isDesktopWide) {
        stageGroupRef.current.position.set(
          1.85 * (1 - smoothstep(0.68, 0.81, p)),
          0,
          0
        );
        stageGroupRef.current.scale.setScalar(1);
      } else {
        const halfTan = Math.tan(THREE.MathUtils.degToRad(38 / 2));
        const visibleH = 2 * camZ * halfTan;
        const visibleW = visibleH * aspect;

        if (isPortrait) {
          // Fit stages 01-04 and stage 05 (logo + halo rings) cleanly inside the
          // upper open viewport above the bottom storytelling card.
          const stagesScale = Math.min(
            1,
            (visibleW * 0.94) / 5.55,
            (visibleH * 0.5) / 4.75
          );
          const finaleScale = Math.min(
            1,
            (visibleW * 0.94) / 4.65,
            (visibleH * 0.52) / 4.35
          );
          const fitScale = lerp(stagesScale, finaleScale, logoReveal);
          const stagesY = visibleH * 0.135;
          const finaleY = visibleH * 0.105 - 0.72 * fitScale;
          stageGroupRef.current.position.set(
            0,
            lerp(stagesY, finaleY, logoReveal),
            0
          );
          stageGroupRef.current.scale.setScalar(Math.max(0.28, fitScale));
        } else {
          // Compact landscape (<1024px wide or short mobile landscape)
          const fitScale = Math.min(1, (visibleH * 0.86) / 4.85);
          stageGroupRef.current.position.set(0, 0, 0);
          stageGroupRef.current.scale.setScalar(Math.max(0.32, fitScale));
        }
      }
    }

    // Chapter 01 & 02: Disconnected Legacy Tools -> X-Ray Diagnostic Explosion
    if (legacyGroupRef.current) {
      const lScale = 1 - smoothstep(0.42, 0.5, p);
      legacyGroupRef.current.visible = legacyVis > 0.02;
      legacyGroupRef.current.children.forEach((child, idx) => {
        const cfg = legacyConfigs[idx];
        const wobble = Math.sin(t * 0.85 + idx * 1.4) * 0.09 * (1 - diagnose * 0.65);
        child.position.set(
          lerp(cfg.base[0], cfg.exp[0], diagnose),
          lerp(cfg.base[1], cfg.exp[1], diagnose) + wobble,
          lerp(cfg.base[2], cfg.exp[2], diagnose)
        );
        const flatten = diagnose * 0.5;
        child.rotation.set(
          cfg.rot[0] * (1 - flatten),
          cfg.rot[1] * (1 - flatten) + (idx === 3 ? 0 : Math.sin(t * 0.4 + idx) * 0.06),
          cfg.rot[2] * (1 - flatten) + (idx === 3 ? t * 0.45 : 0)
        );
        child.scale.setScalar(Math.max(0.001, lScale * 0.92));
      });
    }

    // Chapter 02 Diagnostic Laser Scanner
    if (scannerRef.current) {
      const scanActive = smoothstep(0.18, 0.25, p) * (1 - smoothstep(0.41, 0.48, p));
      scannerRef.current.visible = scanActive > 0.02;
      scannerRef.current.scale.setScalar(lerp(0.85, 1.0, scanActive));
      scannerRef.current.position.y = Math.sin(t * 2.1 + p * 8) * 1.35;
    }

    // Chapter 03 & 04: 5 Connected Disciplines -> Unified Ecosystem Platform
    if (capabilitiesGroupRef.current) {
      const capScale = capEnter * (1 - finaleMerge * 0.96);
      capabilitiesGroupRef.current.visible = capScale > 0.02;

      const orbitRadius = lerp(2.05, 1.72, ecosystemLock);
      capabilitiesGroupRef.current.rotation.z = lerp(0, Math.PI * 0.04, ecosystemLock);

      capabilitiesGroupRef.current.children.forEach((child, idx) => {
        const a = capAngles[idx] + lerp(t * 0.08, 0, ecosystemLock);
        const flatY = Math.sin(a) * orbitRadius;
        const flatX = Math.cos(a) * orbitRadius;

        if (ecosystemLock < 0.01) {
          child.position.set(flatX, flatY + Math.sin(t * 1.1 + idx) * 0.06, Math.sin(a * 2) * 0.16);
          child.rotation.set(0, Math.sin(t * 0.55 + idx) * 0.18, 0);
        } else {
          const px = Math.cos(capAngles[idx]) * 1.85;
          const pz = -Math.sin(capAngles[idx]) * 1.85;
          child.position.set(
            lerp(flatX, px, ecosystemLock),
            lerp(flatY, 0.34, ecosystemLock),
            lerp(0, pz, ecosystemLock)
          );
          child.rotation.set(
            lerp(0, -0.18, ecosystemLock),
            lerp(0, capAngles[idx] - Math.PI / 2, ecosystemLock),
            0
          );
        }

        const pulseScale = 1 + Math.max(0, Math.sin(t * 2.2 - idx * 1.15)) * 0.08 * (1 - ecosystemLock);
        child.scale.setScalar(Math.max(0.001, capScale * 0.88 * pulseScale));
      });
    }

    if (hubRef.current) {
      const hubVis = capEnter * (1 - finaleMerge * 0.92);
      hubRef.current.visible = hubVis > 0.02;
      hubRef.current.scale.setScalar(Math.max(0.001, hubVis * lerp(0.95, 1.18, ecosystemLock)));
      hubRef.current.position.y = lerp(0, 0.24, ecosystemLock);
      hubRef.current.rotation.y = t * 0.9;
    }

    // Smoothly interpolated fiber buses via setFromUnitVectors (zero snap!)
    capAngles.forEach((baseAngle, idx) => {
      const spoke = spokeRefs.current[idx];
      const pulse = pulseRefs.current[idx];
      const a = baseAngle + lerp(t * 0.08, 0, ecosystemLock);
      const rFlat = 2.05;
      const flatX = Math.cos(a) * rFlat;
      const flatY = Math.sin(a) * rFlat;
      const platX = Math.cos(baseAngle) * 1.85;
      const platZ = -Math.sin(baseAngle) * 1.85;

      hubPos.set(0, lerp(0, 0.24, ecosystemLock), 0);
      spokeEnd.set(
        lerp(flatX, platX, ecosystemLock),
        lerp(flatY, 0.2, ecosystemLock),
        lerp(0, platZ, ecosystemLock)
      );
      spokeDir.copy(spokeEnd).sub(hubPos);
      const dist = spokeDir.length();

      if (spoke) {
        spoke.visible = capEnter > 0.05 && finaleMerge < 0.92 && dist > 0.01;
        if (spoke.visible) {
          spoke.position.copy(hubPos).addScaledVector(spokeDir, 0.5);
          spokeDir.normalize();
          spoke.quaternion.setFromUnitVectors(UP_AXIS, spokeDir);
          spoke.scale.set(1, dist * capEnter * (1 - finaleMerge), 1);
        }
      }

      if (pulse) {
        pulse.visible = capEnter > 0.15 && finaleMerge < 0.9 && dist > 0.01;
        if (pulse.visible) {
          const frac = (t * 0.65 + idx * 0.2) % 1;
          pulse.position.lerpVectors(hubPos, spokeEnd, frac);
          pulse.scale.setScalar(0.052 * capEnter * (1 - finaleMerge));
        }
      }
    });

    if (platformRef.current) {
      const platVis = ecosystemLock * (1 - finaleMerge * 0.96);
      platformRef.current.visible = platVis > 0.02;
      platformRef.current.scale.setScalar(Math.max(0.001, lerp(0.55, 1.0, platVis)));
      platformRef.current.rotation.y = t * 0.12;
      platformRef.current.position.y = lerp(-0.85, -0.05, platVis);
    }

    // Sparks pushed deeper behind the finale logo so zero dots cross the logo face
    if (instancedRef.current) {
      const orderFactor = smoothstep(0.42, 0.72, p);
      sparkData.forEach((item, i) => {
        const wave = Math.sin(t * 0.8 + item.phase) * 0.12 * (1 - orderFactor * 0.8);
        dummy.position.set(
          lerp(item.chaos.x, item.order.x, orderFactor),
          lerp(item.chaos.y, item.order.y, orderFactor) + wave,
          lerp(item.chaos.z, item.order.z - logoReveal * 0.8, orderFactor)
        );
        dummy.rotation.set(0, t * 0.3 * (1 - orderFactor), 0);
        dummy.scale.setScalar(item.scale * lerp(1.0, 0.75, logoReveal));
        dummy.updateMatrix();
        instancedRef.current!.setMatrixAt(i, dummy.matrix);
      });
      instancedRef.current.instanceMatrix.needsUpdate = true;
    }

    // Chapter 05 — The Shift: UP ribbon, halo rings & copy stay locked rigidly to the screen;
    // ONLY the bent shift arrow detaches and launches upward pulling the screen via its tow-beam.
    if (ringsRef.current) {
      ringsRef.current.visible = logoReveal > 0.02;
      ringsRef.current.position.set(0, 0.72, 0.1);
      ringsRef.current.scale.setScalar(lerp(0.6, 0.88, logoReveal));
      ringsRef.current.rotation.z = t * 0.06 + p * 0.6;
      if (ringMat1Ref.current) ringMat1Ref.current.opacity = logoReveal * 0.55;
      if (ringMat2Ref.current) ringMat2Ref.current.opacity = logoReveal * 0.85;
    }

    if (logoGroupRef.current) {
      logoGroupRef.current.visible = logoReveal > 0.02;
      logoGroupRef.current.scale.setScalar(lerp(0.4, 0.8, logoReveal));
      logoGroupRef.current.rotation.y =
        (lerp(-0.45, 0, logoReveal) + Math.sin(t * 0.45) * 0.06 * logoReveal) * (1 - launchRaw);
      logoGroupRef.current.rotation.x = lerp(0.16, 0, logoReveal) * (1 - launchRaw);
      logoGroupRef.current.position.set(0, lerp(0.2, 0.72, logoReveal), 0.55);

      if (logoUMatRef.current) logoUMatRef.current.opacity = logoReveal;
      if (logoPMatRef.current) {
        logoPMatRef.current.opacity = logoReveal;
        logoPMatRef.current.emissiveIntensity =
          lerp(0.15, 0.45, logoReveal) + arrowCharge * 1.15 + launchRaw * 1.5;
      }
    }

    // ONLY the arrow detaches out of the P bowl and stays visible near the top of the screen
    if (arrowMeshRef.current) {
      const recoilY = -arrowCharge * 0.14;
      const recoilX = -arrowCharge * 0.06;
      arrowMeshRef.current.position.set(
        recoilX + launchEase * 0.22,
        recoilY + launchEase * 1.52,
        launchEase * 0.3
      );
      arrowMeshRef.current.rotation.set(
        -launchEase * 0.12,
        0,
        launchEase * 0.36
      );
      arrowMeshRef.current.scale.setScalar(1 + arrowCharge * 0.06 + launchEase * 0.14);
    }

    // Subtle glowing taut tow-beam anchored from the launched arrow straight down to the UP socket
    if (towBeamRef.current && towBeamMatRef.current) {
      const beamAlpha = smoothstep(0.89, 0.93, p);
      towBeamRef.current.visible = beamAlpha > 0.02;
      if (towBeamRef.current.visible) {
        const beamLength = Math.max(0.12, launchEase * 1.55);
        towBeamRef.current.position.set(
          0.14 * launchEase,
          beamLength * 0.5,
          0.1
        );
        towBeamRef.current.scale.set(0.7 + launchEase * 0.45, beamLength, 1);
        towBeamRef.current.rotation.z = -launchEase * 0.1;
        towBeamMatRef.current.opacity = beamAlpha * 0.58;
      }
    }
  });

  const ringSegs = mobile ? 40 : simplified ? 48 : 72;

  return (
    <>
      <ambientLight intensity={0.34} />
      <directionalLight position={[5, 6, 5]} intensity={1.9} color="#f5f8f2" />
      <directionalLight position={[-5, -2, 3]} intensity={0.95} color="#d1f033" />

      <Environment resolution={mobile ? 64 : 128} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.4}
          position={[0, 6, 3]}
          scale={[12, 4, 1]}
          color="#ffffff"
        />
        <Lightformer
          form="ring"
          intensity={1.6}
          position={[-6, 1, 2]}
          rotation={[0, Math.PI / 2, 0]}
          scale={6}
          color="#d1f033"
        />
        <Lightformer
          form="rect"
          intensity={1.2}
          position={[6, -1.5, 2]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[8, 4, 1]}
          color="#b2c2b6"
        />
      </Environment>

      <group ref={stageGroupRef}>
        <LegacyClutter groupRef={legacyGroupRef} />

        <group ref={scannerRef} visible={false}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <planeGeometry args={[4.4, 2.4]} />
            <meshStandardMaterial
              color="#d1f033"
              emissive="#b6db18"
              emissiveIntensity={1.2}
              transparent
              opacity={0.14}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh position={[0, 0, 1.2]}>
            <boxGeometry args={[4.4, 0.028, 0.028]} />
            <meshStandardMaterial
              color="#e4ff5e"
              emissive="#d1f033"
              emissiveIntensity={2.0}
            />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[2.15, 0.012, 8, 4]} />
            <meshStandardMaterial color="#d1f033" emissive="#a8c918" emissiveIntensity={1.1} />
          </mesh>
        </group>

        <group ref={capabilitiesGroupRef} visible={false}>
          <WebsiteSculpture />
          <SearchSculpture />
          <BrandingSculpture />
          <AutomationSculpture />
          <SystemsSculpture />
        </group>

        <group ref={hubRef} visible={false}>
          <mesh>
            <octahedronGeometry args={[0.38, 0]} />
            <meshStandardMaterial
              color="#d1f033"
              emissive="#b0d415"
              emissiveIntensity={1.15}
              metalness={0.35}
              roughness={0.2}
            />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.56, 0.02, 10, 32]} />
            <meshStandardMaterial color="#e8ede9" metalness={0.9} roughness={0.2} />
          </mesh>
        </group>

        {capAngles.map((_, idx) => (
          <mesh
            key={`spoke-${idx}`}
            ref={(el) => {
              spokeRefs.current[idx] = el;
            }}
            visible={false}
          >
            <cylinderGeometry args={[0.014, 0.014, 1, 8]} />
            <meshStandardMaterial
              color="#d1f033"
              emissive="#a8c918"
              emissiveIntensity={0.95}
            />
          </mesh>
        ))}

        {capAngles.map((_, idx) => (
          <mesh
            key={`pulse-${idx}`}
            ref={(el) => {
              pulseRefs.current[idx] = el;
            }}
            visible={false}
          >
            <sphereGeometry args={[1, 10, 10]} />
            <meshStandardMaterial
              color="#ffffff"
              emissive="#e4ff5e"
              emissiveIntensity={2.0}
            />
          </mesh>
        ))}

        <group ref={platformRef} visible={false}>
          <mesh position={[0, -0.06, 0]}>
            <cylinderGeometry args={[2.55, 2.68, 0.14, mobile ? 28 : simplified ? 36 : 48]} />
            <meshStandardMaterial color="#101411" metalness={0.85} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.018, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[2.52, 0.02, 10, ringSegs]} />
            <meshStandardMaterial color="#d1f033" emissive="#a8c918" emissiveIntensity={1.0} />
          </mesh>
          <mesh position={[0, 0.018, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.85, 0.014, 8, ringSegs]} />
            <meshStandardMaterial color="#707972" metalness={0.85} roughness={0.28} />
          </mesh>
          <mesh position={[0, 0.018, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.92, 0.012, 8, ringSegs]} />
            <meshStandardMaterial color="#555f57" metalness={0.85} roughness={0.28} />
          </mesh>
        </group>

        <instancedMesh ref={instancedRef} args={[undefined, undefined, sparkData.length]}>
          <octahedronGeometry args={[1, 0]} />
          <meshStandardMaterial metalness={0.55} roughness={0.28} />
        </instancedMesh>

        <group ref={ringsRef} visible={false}>
          <mesh>
            <torusGeometry args={[2.15, 0.016, 10, ringSegs]} />
            <meshStandardMaterial
              ref={ringMat1Ref}
              color="#879088"
              metalness={0.92}
              roughness={0.25}
              transparent
              opacity={0}
            />
          </mesh>
          <mesh rotation={[0, 0, Math.PI * 0.15]}>
            <torusGeometry args={[2.46, 0.012, 10, ringSegs, Math.PI * 1.4]} />
            <meshStandardMaterial
              ref={ringMat2Ref}
              color="#d1f033"
              emissive="#a8c918"
              emissiveIntensity={1.0}
              transparent
              opacity={0}
            />
          </mesh>
        </group>

        <group ref={logoGroupRef} scale={0.8} visible={false}>
          {/* UP ribbon base (pulled upward by the arrow's tow beam) */}
          <mesh geometry={uGeometry}>
            <meshStandardMaterial
              ref={logoUMatRef}
              color="#d1f033"
              emissive="#7f9b0d"
              emissiveIntensity={0.28}
              metalness={0.48}
              roughness={0.22}
              transparent
              opacity={0}
            />
          </mesh>
          {/* Tapered electric-lime slipstream / tow-beam connecting arrow to ribbon & section */}
          <mesh ref={towBeamRef} visible={false}>
            <planeGeometry args={[0.11, 1]} />
            <meshStandardMaterial
              ref={towBeamMatRef}
              color="#d1f033"
              emissive="#e4ff5e"
              emissiveIntensity={1.9}
              transparent
              opacity={0}
              side={THREE.DoubleSide}
            />
          </mesh>
          {/* Official bent shift arrow — detaches & rockets upward dragging 05 — The Shift! */}
          <mesh ref={arrowMeshRef} geometry={pGeometry}>
            <meshStandardMaterial
              ref={logoPMatRef}
              color="#f5f7f2"
              emissive="#d1f033"
              emissiveIntensity={0.3}
              metalness={0.68}
              roughness={0.18}
              transparent
              opacity={0}
            />
          </mesh>
        </group>
      </group>
    </>
  );
}

export default function TransformationCanvas({
  progressRef,
  simplified = false,
  mobile = false,
  active = true,
  onContextLost,
}: SceneProps) {
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={[1, mobile ? 1.35 : simplified ? 1.15 : 1.35]}
      camera={{ position: [1.4, -0.35, 7.6], fov: 38 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
        stencil: false,
      }}
      onCreated={({ gl }) => {
        const canvas = gl.domElement;
        const handleLost = (event: Event) => {
          event.preventDefault();
          onContextLost?.();
        };
        canvas.addEventListener("webglcontextlost", handleLost, false);
      }}
      className="h-full w-full touch-pan-y"
    >
      <TransformationScene
        progressRef={progressRef}
        simplified={simplified}
        mobile={mobile}
      />
    </Canvas>
  );
}
