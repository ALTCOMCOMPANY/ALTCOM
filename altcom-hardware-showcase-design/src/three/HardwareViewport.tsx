import { Component, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { AltcomModel } from "./AltcomModel";
import { VIEWS, type Goal } from "./views";

class Boundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function Rig({ goal, autoRotate }: { goal: Goal; autoRotate: boolean }) {
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  const controls = useRef<OrbitControlsImpl>(null);
  const tween = useRef<{ pos: THREE.Vector3; target: THREE.Vector3; sph: THREE.Spherical } | null>(null);
  const first = useRef(true);
  const off = useRef(new THREE.Vector3());
  const cur = useRef(new THREE.Spherical());

  useEffect(() => {
    const aspect = size.width / Math.max(size.height, 1);
    const k = THREE.MathUtils.clamp(1.15 / aspect, 1, 1.9);
    const t = new THREE.Vector3(...goal.target);
    const p = new THREE.Vector3(...goal.pos).sub(t).multiplyScalar(k).add(t);
    if (first.current && controls.current) {
      first.current = false;
      camera.position.copy(p);
      controls.current.target.copy(t);
      controls.current.update();
      return;
    }
    tween.current = { pos: p, target: t, sph: new THREE.Spherical().setFromVector3(p.clone().sub(t)) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [goal.nonce]);

  // Orbit-style tween: interpolate in spherical coordinates around the target so the
  // camera swings around the chassis instead of cutting through it.
  useFrame((_, dt) => {
    const c = controls.current;
    const tw = tween.current;
    if (!c || !tw) return;
    const d = Math.min(dt, 0.1);
    const lam = 3.2;
    const k = 1 - Math.exp(-lam * d);
    const s = cur.current;
    s.setFromVector3(off.current.copy(camera.position).sub(c.target));
    const dTheta = Math.atan2(Math.sin(tw.sph.theta - s.theta), Math.cos(tw.sph.theta - s.theta));
    s.radius += (tw.sph.radius - s.radius) * k;
    s.phi += (tw.sph.phi - s.phi) * k;
    s.theta += dTheta * k;
    s.makeSafe();
    c.target.lerp(tw.target, k);
    camera.position.copy(c.target).add(off.current.setFromSpherical(s));
    c.update();
    if (
      Math.abs(tw.sph.radius - s.radius) < 0.02 &&
      Math.abs(dTheta) < 0.004 &&
      Math.abs(tw.sph.phi - s.phi) < 0.004 &&
      c.target.distanceTo(tw.target) < 0.01
    ) {
      tween.current = null;
    }
  });

  return (
    <OrbitControls
      ref={controls as RefObject<OrbitControlsImpl>}
      makeDefault
      enablePan={false}
      enableDamping
      dampingFactor={0.07}
      rotateSpeed={0.7}
      zoomSpeed={0.7}
      minDistance={3}
      maxDistance={20}
      autoRotate={autoRotate}
      autoRotateSpeed={0.9}
      onStart={() => {
        tween.current = null;
      }}
    />
  );
}

function Rings() {
  const a = useRef<THREE.Mesh>(null);
  const b = useRef<THREE.Mesh>(null);
  useFrame((_, dt) => {
    if (a.current) a.current.rotation.z += dt * 0.05;
    if (b.current) b.current.rotation.z -= dt * 0.03;
  });
  return (
    <group position={[0, 1.1, -0.6]}>
      <mesh ref={a} rotation={[Math.PI / 3.1, 0.1, 0.3]}>
        <torusGeometry args={[5.4, 0.006, 6, 220]} />
        <meshBasicMaterial color="#38BDF8" transparent opacity={0.28} />
      </mesh>
      <mesh ref={b} rotation={[Math.PI / 2.6, -0.25, 0]}>
        <torusGeometry args={[6.4, 0.005, 6, 240]} />
        <meshBasicMaterial color="#F59E0B" transparent opacity={0.16} />
      </mesh>
    </group>
  );
}

type Props = {
  xray: boolean;
  selected: string | null;
  onSelect: (id: string) => void;
  goal: Goal;
  autoRotate?: boolean;
  className?: string;
  fallback?: ReactNode;
};

export function HardwareViewport({ xray, selected, onSelect, goal, autoRotate = false, className, fallback }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "200px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={wrap} className={className}>
      <Boundary
        fallback={
          fallback ?? (
            <div className="flex h-full items-center justify-center p-6 text-center font-mono text-xs text-[#8E9BB0]">
              WebGL is unavailable in this browser. Use the reference sheet view.
            </div>
          )
        }
      >
        <Canvas
          frameloop={visible ? "always" : "never"}
          dpr={[1, 1.75]}
          camera={{ position: VIEWS.free.pos, fov: 32, near: 0.1, far: 80 }}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
          onCreated={({ gl }) => {
            gl.setClearColor(0x000000, 0);
            gl.toneMapping = THREE.ACESFilmicToneMapping;
            gl.toneMappingExposure = 1.05;
            setReady(true);
          }}
          style={{ touchAction: "pan-y" }}
        >
          <ambientLight intensity={0.25} />
          <directionalLight position={[-4, 6, 8]} intensity={1.5} color="#ffffff" />
          <directionalLight position={[6, 2, -6]} intensity={1.2} color="#b9dcf5" />
          <directionalLight position={[0, -6, 4]} intensity={0.35} color="#ffcf94" />
          <Environment resolution={256} frames={1}>
            <Lightformer form="rect" intensity={3.2} position={[0, 6, 3]} scale={[12, 5, 1]} target={[0, 0, 0]} />
            <Lightformer form="rect" intensity={2.2} position={[-6, 1, 6]} scale={[2.5, 9, 1]} target={[0, 0, 0]} />
            <Lightformer form="rect" intensity={2.6} position={[7, 1, 3]} scale={[2.5, 9, 1]} color="#d4eaff" target={[0, 0, 0]} />
            <Lightformer form="rect" intensity={1.6} position={[0, 2, -7]} scale={[12, 7, 1]} color="#d8e8f4" target={[0, 0, 0]} />
            <Lightformer form="rect" intensity={0.5} position={[0, -5, 2]} scale={[12, 6, 1]} color="#f6c88f" target={[0, 0, 0]} />
          </Environment>

          <Rings />
          <group position={[0, 0, 0]}>
            <AltcomModel xray={xray} selected={selected} onSelect={onSelect} />
          </group>
          <Rig goal={goal} autoRotate={autoRotate} />
        </Canvas>
      </Boundary>
      {!ready && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center font-mono text-[11px] uppercase tracking-[0.2em] text-[#8E9BB0]">
          Initialising viewport…
        </div>
      )}
    </div>
  );
}
