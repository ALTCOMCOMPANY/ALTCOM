import { createContext, useContext, useMemo, useRef, type ReactNode } from "react";
import * as THREE from "three";
import { Html, RoundedBox } from "@react-three/drei";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { ANT_KNURL, ANT_NUT, ANT_RUBBER, ANT_X } from "@/data/antenna";
import { SUBSYSTEMS } from "@/data/subsystems";
import {
  D,
  H,
  W,
  bottomEdgeTexture,
  brushedTexture,
  dpadTexture,
  faceDecalTexture,
  iconTexture,
  labelTexture,
  pcbTexture,
  rightEdgeTexture,
  screenTexture,
} from "./textures";

type V3 = [number, number, number];

/* ---------- selection context for the X-ray internals ---------- */
type Ctx = { selected: string | null; pick: (id: string) => void; xray: boolean };
const SubCtx = createContext<Ctx>({ selected: null, pick: () => {}, xray: false });

const Z0 = D / 2; // front face plane
const PCB_TOP = -0.075;
const RIGHT_POGO_Y = -0.1;

type Fade = { mat: THREE.Material & { opacity: number }; base: number; x: number; decal?: boolean };

function Slab({
  size,
  pos = [0, 0, 0],
  color,
  metalness = 0.15,
  roughness = 0.55,
}: {
  size: V3;
  pos?: V3;
  color: string;
  metalness?: number;
  roughness?: number;
}) {
  return (
    <mesh position={pos}>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} metalness={metalness} roughness={roughness} />
    </mesh>
  );
}

function Label({ text, sub, pos, size, fg }: { text: string; sub?: string; pos: V3; size: [number, number]; fg?: string }) {
  const t = useMemo(() => labelTexture(text, "#00000000", fg ?? "#2b2f34", sub), [text, sub, fg]);
  return (
    <mesh position={pos}>
      <planeGeometry args={size} />
      <meshBasicMaterial map={t} transparent toneMapped={false} depthWrite={false} />
    </mesh>
  );
}

/** Selectable internal module with cyan pulse + bracket outline */
function Mod({
  id,
  pos,
  box,
  boxOff = [0, 0],
  children,
}: {
  id: string;
  pos: [number, number];
  box: V3;
  boxOff?: [number, number];
  children: ReactNode;
}) {
  const { selected, pick, xray } = useContext(SubCtx);
  const g = useRef<THREE.Group>(null);
  const sel = selected === id;
  const [bw, bh, bd] = box;
  const boxGeo = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(bw + 0.06, bh + 0.06, bd + 0.04)), [bw, bh, bd]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    g.current?.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
      if (!m || !m.emissive || m.userData.keep) return;
      if (sel) {
        m.emissive.set("#38BDF8");
        m.emissiveIntensity = 0.2 + 0.2 * (0.5 + 0.5 * Math.sin(t * 3.2));
      } else if (m.emissiveIntensity) {
        m.emissiveIntensity = 0;
      }
    });
  });

  return (
    <group
      ref={g}
      position={[pos[0], pos[1], PCB_TOP]}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        if (!xray) return;
        e.stopPropagation();
        pick(id);
      }}
      onPointerOver={(e: ThreeEvent<PointerEvent>) => {
        if (!xray) return;
        e.stopPropagation();
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => (document.body.style.cursor = "")}
    >
      {children}
      <lineSegments geometry={boxGeo} position={[boxOff[0], boxOff[1], box[2] / 2]} visible={sel && xray} renderOrder={30}>
        <lineBasicMaterial color="#38BDF8" depthTest={false} transparent opacity={0.95} />
      </lineSegments>
    </group>
  );
}

/* ------------------------------ antenna ------------------------------ */
function Antenna({ x }: { x: number }) {
  const lathe = useMemo(() => new THREE.LatheGeometry(ANT_RUBBER.map(([r, y]) => new THREE.Vector2(r, y)), 36), []);
  return (
    <group position={[x, H / 2 - 0.01, 0]}>
      <mesh position={[0, (ANT_NUT.y0 + ANT_NUT.y1) / 2, 0]}>
        <cylinderGeometry args={[ANT_NUT.r, ANT_NUT.r, ANT_NUT.y1 - ANT_NUT.y0, 6]} />
        <meshStandardMaterial color="#c8a24a" metalness={1} roughness={0.28} />
      </mesh>
      <mesh position={[0, (ANT_KNURL.y0 + ANT_KNURL.y1) / 2, 0]}>
        <cylinderGeometry args={[ANT_KNURL.r, ANT_KNURL.r, ANT_KNURL.y1 - ANT_KNURL.y0, 40]} />
        <meshStandardMaterial color="#121416" metalness={0.5} roughness={0.42} flatShading />
      </mesh>
      <mesh geometry={lathe}>
        <meshStandardMaterial color="#0f1113" metalness={0.15} roughness={0.5} />
      </mesh>
    </group>
  );
}

/* ----------------------------- the model ----------------------------- */
export function AltcomModel({
  xray,
  selected,
  onSelect,
}: {
  xray: boolean;
  selected: string | null;
  onSelect: (id: string) => void;
}) {
  const internals = useRef<THREE.Group>(null);
  const edgeMat = useRef<THREE.LineBasicMaterial>(null);
  const prog = useRef(0);

  const R = useMemo(() => {
    const brushed = brushedTexture();
    const fades: Fade[] = [];
    const reg = <T extends THREE.Material & { opacity: number }>(mat: T, x: number, base = 1, decal = false) => {
      fades.push({ mat, base, x, decal });
      return mat;
    };
    const screenTex = screenTexture();
    const metal = reg(
      new THREE.MeshPhysicalMaterial({
        color: "#c9cdd2",
        metalness: 1,
        roughness: 0.4,
        roughnessMap: brushed,
        bumpMap: brushed,
        bumpScale: 0.35,
        clearcoat: 0.12,
        clearcoatRoughness: 0.55,
      }),
      0.1,
    );
    const key = reg(
      new THREE.MeshPhysicalMaterial({
        color: "#d4d7db",
        metalness: 1,
        roughness: 0.34,
        roughnessMap: brushed,
        clearcoat: 0.2,
      }),
      0.1,
    );
    const bezel = reg(new THREE.MeshStandardMaterial({ color: "#07090a", roughness: 0.28, metalness: 0.2 }), 0.08);
    const screen = reg(
      new THREE.MeshStandardMaterial({
        map: screenTex,
        emissiveMap: screenTex,
        emissive: new THREE.Color("#ffffff"),
        emissiveIntensity: 0.5,
        roughness: 0.72,
        metalness: 0,
      }),
      0.06,
    );
    const decal = reg(
      new THREE.MeshBasicMaterial({ map: faceDecalTexture(), transparent: true, depthWrite: false, toneMapped: false }),
      0.15,
      1,
      true,
    );
    const dpadTex = reg(
      new THREE.MeshBasicMaterial({ map: dpadTexture(), transparent: true, depthWrite: false, toneMapped: false }),
      0.1,
      1,
      true,
    );
    const dshadow = reg(
      new THREE.MeshBasicMaterial({ color: "#000", transparent: true, opacity: 0.13, depthWrite: false }),
      0,
      0.13,
      true,
    );
    const bottomDecal = new THREE.MeshBasicMaterial({ map: bottomEdgeTexture(), transparent: true, depthWrite: false, toneMapped: false });
    const rightDecal = new THREE.MeshBasicMaterial({ map: rightEdgeTexture(RIGHT_POGO_Y), transparent: true, depthWrite: false, toneMapped: false });
    const icons = (["home", "menu", "logs"] as const).map((k) =>
      reg(new THREE.MeshBasicMaterial({ map: iconTexture(k), transparent: true, depthWrite: false, toneMapped: false }), 0.1, 1, true),
    );
    const gold = new THREE.MeshStandardMaterial({ color: "#dcae3c", metalness: 1, roughness: 0.2 });
    const screwMat = reg(new THREE.MeshStandardMaterial({ color: "#7a7f86", metalness: 1, roughness: 0.38 }), 0.15);
    const slotMat = reg(new THREE.MeshStandardMaterial({ color: "#16181b", roughness: 0.7 }), 0.15);
    const ledMat = new THREE.MeshStandardMaterial({
      color: "#eaf8ff",
      emissive: new THREE.Color("#bfe8ff"),
      emissiveIntensity: 2.2,
      roughness: 0.3,
    });
    ledMat.userData.keep = true;

    // cross D-pad geometry
    const L = 0.36;
    const a = 0.125;
    const s = new THREE.Shape();
    s.moveTo(a, a);
    s.lineTo(a, L);
    s.lineTo(-a, L);
    s.lineTo(-a, a);
    s.lineTo(-L, a);
    s.lineTo(-L, -a);
    s.lineTo(-a, -a);
    s.lineTo(-a, -L);
    s.lineTo(a, -L);
    s.lineTo(a, -a);
    s.lineTo(L, -a);
    s.lineTo(L, a);
    s.closePath();
    const dpadGeo = new THREE.ExtrudeGeometry(s, {
      depth: 0.03,
      bevelEnabled: true,
      bevelSize: 0.035,
      bevelThickness: 0.03,
      bevelSegments: 5,
      curveSegments: 8,
    });
    const btnGeo = new THREE.LatheGeometry(
      [
        new THREE.Vector2(0, 0.062),
        new THREE.Vector2(0.15, 0.062),
        new THREE.Vector2(0.18, 0.05),
        new THREE.Vector2(0.19, 0.03),
        new THREE.Vector2(0.19, 0),
      ],
      48,
    );
    const bracket = new THREE.EdgesGeometry(new THREE.BoxGeometry(W, H, D));
    return { fades, metal, key, bezel, screen, decal, dpadTex, dshadow, bottomDecal, rightDecal, icons, gold, screwMat, slotMat, ledMat, dpadGeo, btnGeo, bracket };
  }, []);

  const pcbMap = useMemo(() => pcbTexture(), []);
  const ctx = useMemo<Ctx>(() => ({ selected, pick: onSelect, xray }), [selected, onSelect, xray]);

  useFrame((_, dt) => {
    prog.current = THREE.MathUtils.damp(prog.current, xray ? 1 : 0, 4.2, Math.min(dt, 0.12));
    const t = prog.current;
    for (const f of R.fades) {
      const o = f.base * (1 - t * (1 - f.x));
      f.mat.opacity = o;
      f.mat.transparent = f.decal ? true : o < 0.995;
      f.mat.depthWrite = f.decal ? false : o > 0.6;
    }
    if (internals.current) internals.current.visible = t > 0.01;
    if (edgeMat.current) edgeMat.current.opacity = t * 0.5;
  });

  const bx = [0.74, 1.11, 1.48];
  const by = -0.69;
  const pinOff = [-0.27, -0.09, 0.09, 0.27];

  return (
    <SubCtx.Provider value={ctx}>
      <group>
        {/* ---------------- chassis ---------------- */}
        <RoundedBox args={[W, H, D]} radius={0.09} smoothness={5}>
          <primitive object={R.metal} attach="material" />
        </RoundedBox>
        <lineSegments geometry={R.bracket}>
          <lineBasicMaterial ref={edgeMat} color="#38BDF8" transparent opacity={0} depthWrite={false} />
        </lineSegments>

        {/* front: bezel + e-ink */}
        <RoundedBox args={[3.34, 1.5, 0.03]} radius={0.07} smoothness={4} position={[0, 0.43, Z0 + 0.004]}>
          <primitive object={R.bezel} attach="material" />
        </RoundedBox>
        <mesh position={[0, 0.43, Z0 + 0.022]}>
          <planeGeometry args={[3.1, 1.3]} />
          <primitive object={R.screen} attach="material" />
        </mesh>

        {/* legends */}
        <mesh position={[0, 0, Z0 + 0.003]}>
          <planeGeometry args={[W, H]} />
          <primitive object={R.decal} attach="material" />
        </mesh>

        {/* D-pad — bottom-left */}
        <group position={[-1.17, -0.8, Z0]}>
          <mesh position={[0, 0, 0.002]}>
            <circleGeometry args={[0.46, 48]} />
            <primitive object={R.dshadow} attach="material" />
          </mesh>
          <mesh geometry={R.dpadGeo} position={[0, 0, 0.012]}>
            <primitive object={R.key} attach="material" />
          </mesh>
          <mesh position={[0, 0, 0.012 + 0.03 + 0.03 + 0.002]}>
            <planeGeometry args={[0.72, 0.72]} />
            <primitive object={R.dpadTex} attach="material" />
          </mesh>
        </group>

        {/* three round buttons — bottom-right */}
        {bx.map((x, i) => (
          <group key={i} position={[x, by, Z0]}>
            <mesh position={[0, 0, 0.003]}>
              <ringGeometry args={[0.19, 0.225, 48]} />
              <primitive object={R.slotMat} attach="material" />
            </mesh>
            <mesh geometry={R.btnGeo} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.0]}>
              <primitive object={R.key} attach="material" />
            </mesh>
            <mesh position={[0, 0, 0.066]}>
              <planeGeometry args={[0.26, 0.26]} />
              <primitive object={R.icons[i]} attach="material" />
            </mesh>
            {/* indicator LED */}
            <mesh position={[0, 0.22, 0.012]}>
              <sphereGeometry args={[0.02, 16, 12]} />
              <primitive object={R.ledMat} attach="material" />
            </mesh>
          </group>
        ))}

        {/* ---------------- bottom edge ---------------- */}
        <mesh position={[0, -H / 2 - 0.0015, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[W, D]} />
          <primitive object={R.bottomDecal} attach="material" />
        </mesh>
        {pinOff.map((o, i) => (
          <mesh key={i} position={[0.93 + o, -H / 2 - 0.014, 0]}>
            <cylinderGeometry args={[0.032, 0.032, 0.04, 20]} />
            <primitive object={R.gold} attach="material" />
          </mesh>
        ))}

        {/* ---------------- right edge: 4-ch pogo dock ---------------- */}
        <mesh position={[W / 2 + 0.0015, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[D, H]} />
          <primitive object={R.rightDecal} attach="material" />
        </mesh>
        {pinOff.map((o, i) => (
          <mesh key={i} position={[W / 2 + 0.014, RIGHT_POGO_Y + o, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.032, 0.032, 0.04, 20]} />
            <primitive object={R.gold} attach="material" />
          </mesh>
        ))}

        {/* ---------------- left edge: two small side switches ---------------- */}
        {[-0.62, -0.86].map((y, i) => (
          <mesh key={i} position={[-W / 2 - 0.012, y, 0.09]}>
            <boxGeometry args={[0.03, 0.15, 0.09]} />
            <primitive object={R.key} attach="material" />
          </mesh>
        ))}

        {/* ---------------- back: clean flat plate, corner screws only ---------------- */}
        {[
          [-1.56, 1.06],
          [1.56, 1.06],
          [-1.56, -1.06],
          [1.56, -1.06],
        ].map(([x, y], i) => (
          <group key={i} position={[x, y, -Z0 - 0.002]} rotation={[Math.PI / 2, 0, 0]}>
            <mesh>
              <cylinderGeometry args={[0.058, 0.058, 0.014, 28]} />
              <primitive object={R.screwMat} attach="material" />
            </mesh>
            <mesh position={[0, -0.0085, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <boxGeometry args={[0.07, 0.012, 0.004]} />
              <primitive object={R.slotMat} attach="material" />
            </mesh>
            <mesh position={[0, -0.0085, 0]} rotation={[Math.PI / 2, 0, Math.PI / 2]}>
              <boxGeometry args={[0.07, 0.012, 0.004]} />
              <primitive object={R.slotMat} attach="material" />
            </mesh>
          </group>
        ))}

        {/* ---------------- 3 SMA antennas — top RIGHT ---------------- */}
        {ANT_X.map((x) => (
          <Antenna key={x} x={x} />
        ))}

        {/* ---------------- X-ray internals ---------------- */}
        <group ref={internals} visible={false}>
          <mesh position={[0, 0, PCB_TOP - 0.025]}>
            <boxGeometry args={[3.3, 2.3, 0.05]} />
            <meshStandardMaterial map={pcbMap} roughness={0.55} metalness={0.2} />
          </mesh>

          {/* decor tact switches: D-pad + 3 buttons */}
          {[
            [-1.17, -0.62],
            [-1.17, -0.98],
            [-1.35, -0.8],
            [-0.99, -0.8],
            [0.74, -0.69],
            [1.11, -0.69],
            [1.48, -0.69],
          ].map(([x, y], i) => (
            <group key={i} position={[x, y, PCB_TOP]}>
              <Slab size={[0.16, 0.16, 0.05]} pos={[0, 0, 0.025]} color="#1a1c20" />
              <mesh position={[0, 0, 0.06]}>
                <cylinderGeometry args={[0.045, 0.045, 0.03, 20]} />
                <meshStandardMaterial color="#2d3035" roughness={0.5} metalness={0.3} />
              </mesh>
            </group>
          ))}

          {/* 01 MCU */}
          <Mod id="mcu" pos={[-1.15, 0.78]} box={[0.62, 0.72, 0.09]}>
            <Slab size={[0.62, 0.72, 0.012]} pos={[0, 0, 0.006]} color="#14171b" />
            <Slab size={[0.6, 0.46, 0.07]} pos={[0, -0.12, 0.04]} color="#b6bbc1" metalness={0.9} roughness={0.35} />
            <Label text="ESP32-S3" sub="WROOM-1" pos={[0, -0.12, 0.077]} size={[0.5, 0.25]} />
            {[0.18, 0.25, 0.32].map((y) => (
              <Slab key={y} size={[0.5, 0.012, 0.006]} pos={[0, y, 0.016]} color="#c9a24a" metalness={1} roughness={0.3} />
            ))}
          </Mod>

          {/* 02 LoRa */}
          <Mod id="lora" pos={[-0.45, 0.55]} box={[0.5, 0.5, 0.07]}>
            <Slab size={[0.5, 0.5, 0.014]} pos={[0, 0, 0.007]} color="#0f3b30" />
            <Slab size={[0.4, 0.36, 0.05]} pos={[-0.02, -0.03, 0.036]} color="#aeb3ba" metalness={0.9} roughness={0.38} />
            <Label text="SX1262" sub="E22-900M22S" pos={[-0.02, -0.03, 0.062]} size={[0.38, 0.19]} />
            <Slab size={[0.06, 0.06, 0.03]} pos={[0.19, 0.2, 0.03]} color="#c8a24a" metalness={1} roughness={0.3} />
          </Mod>

          {/* 03 UHF */}
          <Mod id="uhf" pos={[0.35, 0.62]} box={[0.8, 0.55, 0.07]}>
            <Slab size={[0.8, 0.55, 0.014]} pos={[0, 0, 0.007]} color="#12161a" />
            <Slab size={[0.78, 0.53, 0.05]} pos={[0, 0, 0.036]} color="#a9aeb5" metalness={0.92} roughness={0.36} />
            <Label text="SA818S" sub="UHF 400–480" pos={[0, 0, 0.062]} size={[0.62, 0.31]} />
            {[-0.2, 0.2].map((x) => (
              <Slab key={x} size={[0.07, 0.07, 0.04]} pos={[x, 0.3, 0.03]} color="#c8a24a" metalness={1} roughness={0.3} />
            ))}
          </Mod>

          {/* 04 Si4735 */}
          <Mod id="rx" pos={[1.35, 0.8]} box={[0.3, 0.3, 0.05]}>
            <Slab size={[0.26, 0.26, 0.035]} pos={[0, 0, 0.0175]} color="#0e1013" roughness={0.4} />
            <Slab size={[0.3, 0.3, 0.008]} pos={[0, 0, 0.004]} color="#9aa0a6" metalness={0.9} roughness={0.4} />
            <Label text="Si4735" pos={[0, 0, 0.037]} size={[0.24, 0.12]} fg="#aeb6bf" />
          </Mod>

          {/* 05 Cellular */}
          <Mod id="cell" pos={[0.85, 0.0]} box={[0.7, 0.7, 0.07]}>
            <Slab size={[0.7, 0.7, 0.014]} pos={[0, 0, 0.007]} color="#142428" />
            <Slab size={[0.64, 0.64, 0.05]} pos={[0, 0, 0.036]} color="#bfc4ca" metalness={0.9} roughness={0.4} />
            <Label text="SIM7600E-H" sub="LTE / GSM" pos={[0, 0, 0.062]} size={[0.58, 0.29]} />
            <Slab size={[0.24, 0.32, 0.05]} pos={[0.53, 0, 0.025]} color="#9ea3a9" metalness={0.9} roughness={0.4} />
            <Slab size={[0.16, 0.2, 0.01]} pos={[0.53, 0, 0.052]} color="#101214" />
          </Mod>

          {/* 06 GNSS */}
          <Mod id="gnss" pos={[-1.1, 0.15]} box={[0.82, 0.42, 0.06]} boxOff={[-0.14, 0]}>
            <Slab size={[0.5, 0.42, 0.014]} pos={[0.1, 0, 0.007]} color="#1a3a70" />
            <Slab size={[0.3, 0.26, 0.04]} pos={[0.1, 0, 0.034]} color="#0d1015" roughness={0.45} />
            <Label text="GNSS" sub="M9N / 6558R" pos={[0.1, 0, 0.056]} size={[0.28, 0.14]} fg="#9fb0c4" />
            <Slab size={[0.3, 0.3, 0.04]} pos={[-0.32, 0, 0.02]} color="#d9d1b4" roughness={0.6} />
            <Slab size={[0.18, 0.18, 0.006]} pos={[-0.32, 0, 0.043]} color="#c9a24a" metalness={1} roughness={0.3} />
          </Mod>

          {/* 07 Audio */}
          <Mod id="audio" pos={[-1.05, -0.5]} box={[0.9, 0.62, 0.1]} boxOff={[0, 0.02]}>
            <Slab size={[0.42, 0.38, 0.014]} pos={[0.26, -0.05, 0.007]} color="#c3262e" roughness={0.45} />
            <Slab size={[0.2, 0.14, 0.035]} pos={[0.27, -0.03, 0.03]} color="#0f1113" />
            <Slab size={[0.1, 0.06, 0.03]} pos={[0.12, -0.14, 0.03]} color="#1b1d20" />
            <group position={[-0.28, 0.1, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <mesh position={[0, 0.03, 0]}>
                <cylinderGeometry args={[0.28, 0.28, 0.06, 40]} />
                <meshStandardMaterial color="#26292e" metalness={0.8} roughness={0.4} />
              </mesh>
              <mesh position={[0, 0.062, 0]}>
                <cylinderGeometry args={[0.22, 0.2, 0.02, 40]} />
                <meshStandardMaterial color="#08090a" roughness={0.8} />
              </mesh>
              <mesh position={[0, 0.076, 0]}>
                <cylinderGeometry args={[0.07, 0.07, 0.014, 24]} />
                <meshStandardMaterial color="#1a1c20" roughness={0.6} />
              </mesh>
            </group>
          </Mod>

          {/* 08 microSD */}
          <Mod id="sd" pos={[1.1, -0.65]} box={[0.5, 0.55, 0.05]}>
            <Slab size={[0.5, 0.55, 0.014]} pos={[0, 0, 0.007]} color="#12161a" />
            <Slab size={[0.44, 0.48, 0.03]} pos={[0, -0.02, 0.028]} color="#b7bcc2" metalness={0.95} roughness={0.35} />
            <Slab size={[0.3, 0.05, 0.01]} pos={[0, 0.2, 0.046]} color="#0e1012" />
            <Label text="microSD" sub="TF shield" pos={[0, -0.05, 0.045]} size={[0.38, 0.19]} />
          </Mod>

          {/* 09 Power + I/O */}
          <Mod id="power" pos={[0, -0.35]} box={[0.95, 1.1, 0.1]}>
            <Slab size={[0.95, 1.1, 0.1]} pos={[0, 0, 0.05]} color="#d6a021" metalness={0.15} roughness={0.5} />
            <Slab size={[0.8, 0.86, 0.006]} pos={[0, -0.04, 0.103]} color="#e8e8e3" roughness={0.7} />
            <Label text="Li-Po" sub="1 cell" pos={[0, -0.04, 0.108]} size={[0.5, 0.25]} />
            {/* wires */}
            {[
              ["#c1272d", -0.3],
              ["#101113", -0.22],
            ].map(([c, x]) => {
              const curve = new THREE.CatmullRomCurve3([
                new THREE.Vector3(x as number, 0.55, 0.06),
                new THREE.Vector3((x as number) - 0.08, 0.62, 0.07),
                new THREE.Vector3((x as number) - 0.26, 0.5, 0.05),
                new THREE.Vector3((x as number) - 0.34, 0.3, 0.03),
              ]);
              return (
                <mesh key={c as string}>
                  <tubeGeometry args={[curve, 24, 0.013, 8, false]} />
                  <meshStandardMaterial color={c as string} roughness={0.5} />
                </mesh>
              );
            })}
            {/* USB-C */}
            <Slab size={[0.36, 0.14, 0.08]} pos={[0, -0.8, 0.04]} color="#bfc4ca" metalness={0.95} roughness={0.3} />
            <Slab size={[0.26, 0.04, 0.03]} pos={[0, -0.74, 0.07]} color="#0d0e10" />
            {/* bottom pogo dock */}
            <Slab size={[0.7, 0.14, 0.07]} pos={[0.93, -0.8, 0.035]} color="#0d0e10" />
            {pinOff.map((o) => (
              <Slab key={o} size={[0.04, 0.12, 0.04]} pos={[0.93 + o, -0.8, 0.07]} color="#dcae3c" metalness={1} roughness={0.2} />
            ))}
            {/* right pogo header */}
            <Slab size={[0.1, 0.8, 0.07]} pos={[1.58, 0.25, 0.035]} color="#0d0e10" />
            {pinOff.map((o) => (
              <Slab key={o} size={[0.07, 0.04, 0.04]} pos={[1.58, 0.25 + o, 0.07]} color="#dcae3c" metalness={1} roughness={0.2} />
            ))}
          </Mod>

          {/* hotspots */}
          {xray &&
            SUBSYSTEMS.map((s) => {
              const on = selected === s.id;
              return (
                <Html key={s.id} position={[s.pos[0], s.pos[1], 0.28]} center zIndexRange={[20, 0]}>
                  <button
                    type="button"
                    onClick={() => onSelect(s.id)}
                    aria-label={`${s.n} ${s.part}`}
                    className="relative flex items-center"
                    style={{ transform: "translate3d(0,0,0)" }}
                  >
                    {on && (
                      <span className="pulse-ring absolute left-0 top-0 h-[22px] w-[22px] rounded-full border border-[#38BDF8]" />
                    )}
                    <span
                      className="relative z-10 flex h-[22px] w-[22px] items-center justify-center rounded-full border font-mono text-[9px] font-semibold"
                      style={{
                        background: on ? "#38BDF8" : "rgba(5,7,12,0.78)",
                        color: on ? "#05070C" : "#cfe9fb",
                        borderColor: on ? "#38BDF8" : "rgba(148,163,184,0.5)",
                        backdropFilter: "blur(4px)",
                      }}
                    >
                      {s.n}
                    </span>
                    {on && (
                      <span
                        className="absolute left-[28px] top-1/2 -translate-y-1/2 whitespace-nowrap rounded border px-2 py-[3px] font-mono text-[10px] tracking-wide"
                        style={{
                          background: "rgba(5,7,12,0.88)",
                          borderColor: "rgba(56,189,248,0.55)",
                          color: "#e6f6ff",
                        }}
                      >
                        {s.short}
                      </span>
                    )}
                  </button>
                </Html>
              );
            })}
        </group>
      </group>
    </SubCtx.Provider>
  );
}
