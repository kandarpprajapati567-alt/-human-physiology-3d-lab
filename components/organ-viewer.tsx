"use client";

import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { ContactShadows, OrbitControls, useGLTF } from "@react-three/drei";
import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import type { OrganKey } from "@/lib/organs";

type PhaseName = "Atrial systole" | "Ventricular systole" | "Diastole";
type Props = {
  organ: OrganKey;
  selected: string;
  onSelect: (id: string) => void;
  playing: boolean;
  heartRate: number;
  autoRotate: boolean;
  isolateSelected: boolean;
  visibleStructureIds: string[];
  resetViewKey: number;
  onPhaseChange: (progress: number, phase: PhaseName) => void;
};

const structureAliases: Record<string, string> = {
  "fma9457": "right-atrium", "wall-of-right-atrium": "right-atrium",
  "fma9531": "left-atrium", "wall-of-left-atrium": "left-atrium",
  "fma13884": "ventricular-wall", "wall-of-ventricle": "ventricular-wall",
  "fma9291": "right-ventricle", "cavity-of-right-ventricle": "right-ventricle",
  "fma9466": "left-ventricle", "cavity-of-left-ventricle": "left-ventricle",
  "fma3736": "ascending-aorta", "fma3768": "aortic-arch",
  "fma8612": "pulmonary-trunk", "fma4720": "superior-vena-cava",
  "fma50040": "left-coronary", "left-coronary-artery": "left-coronary",
  "fma50039": "right-coronary", "right-coronary-artery": "right-coronary",
  "ascending-aorta": "ascending-aorta", "aortic-arch": "aortic-arch",
  "arch-of-aorta": "aortic-arch", "pulmonary-trunk": "pulmonary-trunk",
  "superior-vena-cava": "superior-vena-cava",
  // Supplemental BodyParts3D structures (valve leaflets, cusps, papillary muscles and vessels).
  "fma7238": "tricuspid-anterior-leaflet", "anterior-leaflet-of-tricuspid-valve": "tricuspid-anterior-leaflet",
  "fma7239": "tricuspid-posterior-leaflet", "posterior-leaflet-of-tricuspid-valve": "tricuspid-posterior-leaflet",
  "fma7240": "tricuspid-septal-leaflet", "septal-leaflet-of-tricuspid-valve": "tricuspid-septal-leaflet",
  "fma7242": "mitral-anterior-leaflet", "anterior-leaflet-of-mitral-valve": "mitral-anterior-leaflet",
  "fma7243": "mitral-posterior-leaflet", "posterior-leaflet-of-mitral-valve": "mitral-posterior-leaflet",
  "fma7247": "pulmonary-left-anterior-cusp", "left-anterior-cusp-of-pulmonary-valve": "pulmonary-left-anterior-cusp",
  "fma7249": "pulmonary-right-anterior-cusp", "right-anterior-cusp-of-pulmonary-valve": "pulmonary-right-anterior-cusp",
  "fma7250": "pulmonary-posterior-cusp", "posterior-cusp-of-pulmonary-valve": "pulmonary-posterior-cusp",
  "fma7252": "aortic-right-posterior-cusp", "right-posterior-cusp-of-aortic-valve": "aortic-right-posterior-cusp",
  "fma7253": "aortic-anterior-cusp", "anterior-cusp-of-aortic-valve": "aortic-anterior-cusp",
  "fma7254": "aortic-left-posterior-cusp", "left-posterior-cusp-of-aortic-valve": "aortic-left-posterior-cusp",
  "fma7260": "right-ventricle-anterior-papillary-muscle", "anterior-papillary-muscle-of-right-ventricle": "right-ventricle-anterior-papillary-muscle",
  "fma7261": "right-ventricle-posterior-papillary-muscle", "posterior-papillary-muscle-of-right-ventricle": "right-ventricle-posterior-papillary-muscle",
  "fma7262": "right-ventricle-septal-papillary-muscle", "septal-papillary-muscle-of-right-ventricle": "right-ventricle-septal-papillary-muscle",
  "fma7264": "left-ventricle-lateral-papillary-muscle", "lateral-papillary-muscle-of-left-ventricle": "left-ventricle-lateral-papillary-muscle",
  "fma10951": "inferior-vena-cava", "inferior-vena-cava-proximal-segment": "inferior-vena-cava",
  "fma49914": "right-superior-pulmonary-vein", "right-superior-pulmonary-vein-proximal-segments": "right-superior-pulmonary-vein",
  "fma49911": "right-inferior-pulmonary-vein", "right-inferior-pulmonary-vein-proximal-segments": "right-inferior-pulmonary-vein",
  "fma49916": "left-superior-pulmonary-vein", "left-superior-pulmonary-vein-proximal-segments": "left-superior-pulmonary-vein",
  "fma49913": "left-inferior-pulmonary-vein", "left-inferior-pulmonary-vein-proximal-segments": "left-inferior-pulmonary-vein",
};

function getStructureId(object: THREE.Object3D) {
  const raw = String(object.userData.structureId || object.name || "").toLowerCase();
  const normalized = raw.replace(/[\s_-]+/g, "-");
  const fma = raw.match(/fma[\s_-]?(\d+)/i);
  const fmaId = fma ? `fma${fma[1]}` : "";
  return structureAliases[normalized] || structureAliases[fmaId] || structureAliases[normalized.replace(/-/g, "")] || normalized;
}

const palette: Record<string, string> = {
  "right-atrium": "#a96d70",
  "left-atrium": "#b77c76",
  "ventricular-wall": "#ab6159",
  "right-ventricle": "#b86661",
  "left-ventricle": "#d28b72",
  "ascending-aorta": "#c37f6a",
  "aortic-arch": "#ca8d78",
  "pulmonary-trunk": "#789aab",
  "superior-vena-cava": "#8c9fab",
  "left-coronary": "#dfb58a",
  "right-coronary": "#d4a777",
  "tricuspid-anterior-leaflet": "#dac2aa",
  "tricuspid-posterior-leaflet": "#dac2aa",
  "tricuspid-septal-leaflet": "#dac2aa",
  "mitral-anterior-leaflet": "#dac2aa",
  "mitral-posterior-leaflet": "#dac2aa",
  "pulmonary-left-anterior-cusp": "#dac2aa",
  "pulmonary-right-anterior-cusp": "#dac2aa",
  "pulmonary-posterior-cusp": "#dac2aa",
  "aortic-right-posterior-cusp": "#dac2aa",
  "aortic-anterior-cusp": "#dac2aa",
  "aortic-left-posterior-cusp": "#dac2aa",
  "right-ventricle-anterior-papillary-muscle": "#974944",
  "right-ventricle-posterior-papillary-muscle": "#974944",
  "right-ventricle-septal-papillary-muscle": "#974944",
  "left-ventricle-lateral-papillary-muscle": "#974944",
  "inferior-vena-cava": "#5b758b",
  "right-superior-pulmonary-vein": "#9b4e47",
  "right-inferior-pulmonary-vein": "#9b4e47",
  "left-superior-pulmonary-vein": "#9b4e47",
  "left-inferior-pulmonary-vein": "#9b4e47",
};

type Deformer = {
  mesh: THREE.Mesh;
  position: THREE.BufferAttribute;
  original: Float32Array;
  center: THREE.Vector3;
  kind: "ventricle" | "atrium" | "papillary" | "av-valve" | "semilunar-valve";
};

function smoothPulse(phase: number, start: number, peak: number, end: number) {
  if (phase <= start || phase >= end) return 0;
  if (phase < peak) {
    const t = (phase - start) / (peak - start);
    return t * t * (3 - 2 * t);
  }
  const t = (phase - peak) / (end - peak);
  return 1 - t * t * (3 - 2 * t);
}


type AnatomicalRegion = { center: THREE.Vector3; size: THREE.Vector3; min: THREE.Vector3 };

function BloodPool({ region, chamber, color, phaseRef }: { region: AnatomicalRegion; chamber: "atrium" | "ventricle"; color: string; phaseRef: MutableRefObject<number> }) {
  const pool = useRef<THREE.Mesh>(null);
  useFrame(() => {
    if (!pool.current) return;
    const phase = phaseRef.current;
    const ventricular = smoothPulse(phase, 0.015, 0.17, 0.375);
    const atrial = smoothPulse(phase, 0.86, 0.93, 0.995);
    const fill = chamber === "ventricle"
      ? THREE.MathUtils.clamp(0.84 - ventricular * 0.43 + atrial * 0.08, 0.32, 0.98)
      : THREE.MathUtils.clamp(0.62 + ventricular * 0.10 - atrial * 0.20, 0.32, 0.9);
    pool.current.position.set(region.center.x, region.min.y + region.size.y * (0.16 + fill * 0.27), region.center.z);
    pool.current.scale.set(region.size.x * 0.27, region.size.y * (0.13 + fill * 0.19), region.size.z * 0.27);
  });
  return <mesh ref={pool} renderOrder={2}>
    <sphereGeometry args={[1, 28, 20]} />
    <meshPhysicalMaterial color={color} roughness={0.2} metalness={0} transparent opacity={0.78} depthWrite={false} side={THREE.DoubleSide} clearcoat={0.45} clearcoatRoughness={0.2} />
  </mesh>;
}

type FlowMode = "filling" | "ejecting" | "continuous";
function FlowStream({ curve, color, radius, mode, phaseRef }: { curve: THREE.CatmullRomCurve3; color: string; radius: number; mode: FlowMode; phaseRef: MutableRefObject<number> }) {
  const particles = useRef<Array<THREE.Mesh | null>>([]);
  const track = useRef<THREE.Mesh>(null);
  const tube = useMemo(() => new THREE.TubeGeometry(curve, 40, radius, 7, false), [curve, radius]);
  useFrame((state) => {
    const phase = phaseRef.current;
    const active = mode === "continuous" || (mode === "filling" ? phase >= 0.375 : phase < 0.375);
    if (track.current) track.current.visible = active;
    particles.current.forEach((particle, index) => {
      if (!particle) return;
      particle.visible = active;
      if (active) {
        const progress = (state.clock.elapsedTime * (mode === "ejecting" ? 0.82 : 0.58) + index / 4) % 1;
        particle.position.copy(curve.getPointAt(progress));
      }
    });
  });
  return <>
    <mesh ref={track} geometry={tube} renderOrder={1}>
      <meshBasicMaterial color={color} transparent opacity={0.26} depthWrite={false} />
    </mesh>
    {Array.from({ length: 4 }, (_, index) => <mesh key={index} ref={node => { particles.current[index] = node; }} visible={false} renderOrder={3}>
      <sphereGeometry args={[radius * 1.7, 10, 8]} />
      <meshBasicMaterial color={color} transparent opacity={0.96} depthWrite={false} />
    </mesh>)}
  </>;
}

function buildFlowCurve(from: THREE.Vector3, to: THREE.Vector3, bend: number) {
  const middle = from.clone().lerp(to, 0.5);
  middle.z += bend;
  return new THREE.CatmullRomCurve3([from.clone(), middle, to.clone()], false, "centripetal");
}

function HeartMesh({ selected, onSelect, playing, heartRate, isolateSelected, visibleStructureIds, onPhaseChange }: Omit<Props, "organ" | "autoRotate" | "resetViewKey">) {
  const { scene } = useGLTF("/models/heart.glb");
  const { scene: componentScene } = useGLTF("/models/heart-components.glb");
  const model = useMemo(() => {
    const clone = scene.clone(true);
    const components = componentScene.clone(true);
    for (const root of [clone, components]) {
      root.traverse((object) => {
        if (!(object instanceof THREE.Mesh)) return;
        object.castShadow = true;
        object.receiveShadow = true;
        object.geometry = object.geometry.clone();
        object.material = Array.isArray(object.material)
          ? object.material.map((material) => material.clone())
          : object.material.clone();
      });
    }
    clone.add(components);
    return clone;
  }, [scene, componentScene]);

  const bounds = useMemo(() => {
    const box = new THREE.Box3().setFromObject(model);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    const scale = 2.65 / Math.max(size.x, size.y, size.z);
    return { scale, position: center.multiplyScalar(-scale) };
  }, [model]);

  const deformers = useMemo(() => {
    const found: Deformer[] = [];
    model.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      const id = getStructureId(object);
      const kind = id === "ventricular-wall" || id === "right-ventricle" || id === "left-ventricle" ? "ventricle"
        : id === "right-atrium" || id === "left-atrium" ? "atrium"
        : id.includes("papillary-muscle") ? "papillary"
        : id.startsWith("tricuspid-") || id.startsWith("mitral-") ? "av-valve"
        : (id.startsWith("aortic-") || id.startsWith("pulmonary-")) && id.includes("cusp") ? "semilunar-valve" : null;
      if (!kind) return;
      const geometry = object.geometry as THREE.BufferGeometry;
      const position = geometry.getAttribute("position") as THREE.BufferAttribute;
      geometry.computeBoundingBox();
      const center = geometry.boundingBox?.getCenter(new THREE.Vector3()) ?? new THREE.Vector3();
      found.push({
        mesh: object,
        position,
        original: Float32Array.from(position.array as ArrayLike<number>),
        center,
        kind,
      });
    });
    return found;
  }, [model]);

  const phaseRef = useRef(0.12);
  const lastUiUpdate = useRef(0);
  const lastNormalUpdate = useRef(0);
  const pulseGroup = useRef<THREE.Group>(null);

  const regions = useMemo(() => {
    model.updateMatrixWorld(true);
    const boxes = new Map<string, THREE.Box3>();
    model.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      const id = getStructureId(object);
      if (!["right-atrium", "left-atrium", "right-ventricle", "left-ventricle", "superior-vena-cava", "inferior-vena-cava", "right-superior-pulmonary-vein", "left-superior-pulmonary-vein", "pulmonary-trunk", "ascending-aorta"].includes(id)) return;
      const box = new THREE.Box3().setFromObject(object);
      if (box.isEmpty()) return;
      const existing = boxes.get(id);
      if (existing) existing.union(box);
      else boxes.set(id, box);
    });
    const result: Record<string, AnatomicalRegion> = {};
    boxes.forEach((box, id) => {
      result[id] = { center: box.getCenter(new THREE.Vector3()), size: box.getSize(new THREE.Vector3()), min: box.min.clone() };
    });
    return result;
  }, [model]);

  const flowStreams = useMemo(() => {
    const definitions: Array<{ from: string; to: string; color: string; mode: FlowMode; bend: number }> = [
      { from: "superior-vena-cava", to: "right-atrium", color: "#5796c2", mode: "continuous", bend: 0.035 },
      { from: "inferior-vena-cava", to: "right-atrium", color: "#5796c2", mode: "continuous", bend: -0.035 },
      { from: "right-atrium", to: "right-ventricle", color: "#5796c2", mode: "filling", bend: 0.025 },
      { from: "right-ventricle", to: "pulmonary-trunk", color: "#5796c2", mode: "ejecting", bend: -0.025 },
      { from: "left-superior-pulmonary-vein", to: "left-atrium", color: "#c75d5b", mode: "continuous", bend: 0.025 },
      { from: "left-atrium", to: "left-ventricle", color: "#c75d5b", mode: "filling", bend: -0.025 },
      { from: "left-ventricle", to: "ascending-aorta", color: "#c75d5b", mode: "ejecting", bend: 0.025 },
    ];
    return definitions.flatMap((item) => {
      const start = regions[item.from];
      const end = regions[item.to];
      if (!start || !end) return [];
      const span = Math.max(start.size.length(), end.size.length());
      return [{ ...item, curve: buildFlowCurve(start.center, end.center, span * item.bend), radius: span * 0.009 }];
    });
  }, [regions]);

  const visibleIds = useMemo(() => new Set(visibleStructureIds), [visibleStructureIds]);

  useEffect(() => {
    model.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      const id = getStructureId(object);
      object.visible = visibleIds.has(id) && (!isolateSelected || id === selected);
      if (!palette[id]) return;
      const currentMaterials = Array.isArray(object.material) ? object.material : [object.material];
      currentMaterials.forEach((current) => {
        const material = current as THREE.MeshStandardMaterial;
        // Keep the BodyParts3D material's anatomical base colour; do not repaint it.
        material.roughness = 0.72;
        material.metalness = 0;
        material.emissive.set(id === selected ? "#ffffff" : "#000000");
        material.emissiveIntensity = id === selected ? 0.055 : 0;
        material.transparent = false;
        material.opacity = 1;
        material.depthWrite = true;
        material.needsUpdate = true;
      });
    });
  }, [model, selected, isolateSelected, visibleIds]);

  useFrame((state, delta) => {
    if (playing) phaseRef.current = (phaseRef.current + delta * heartRate / 60) % 1;
    const phase = phaseRef.current;
    const ventricularContraction = smoothPulse(phase, 0.015, 0.17, 0.375);
    const atrialContraction = smoothPulse(phase, 0.86, 0.93, 0.995);
    if (pulseGroup.current) pulseGroup.current.scale.setScalar(1 - ventricularContraction * 0.022);

    for (const deformer of deformers) {
      const isValve = deformer.kind === "av-valve" || deformer.kind === "semilunar-valve";
      const amount = deformer.kind === "atrium" ? atrialContraction : ventricularContraction;
      const valveFlex = isValve
        ? (deformer.kind === "av-valve" ? 1 - ventricularContraction : ventricularContraction)
          * (deformer.mesh.geometry.boundingBox?.getSize(new THREE.Vector3()).length() ?? 1) * 0.018
        : 0;
      const radial = 1 - amount * (deformer.kind === "ventricle" ? 0.105 : deformer.kind === "papillary" ? 0.018 : deformer.kind === "atrium" ? 0.055 : 0.012);
      const longitudinal = 1 - amount * (deformer.kind === "ventricle" ? 0.052 : 0.025);
      const twist = amount * (deformer.kind === "ventricle" ? 0.045 : deformer.kind === "papillary" ? 0.012 : 0.018);
      const source = deformer.original;
      const target = deformer.position.array as unknown as Float32Array;
      const halfY = Math.max(0.0001, deformer.mesh.geometry.boundingBox?.getSize(new THREE.Vector3()).y ?? 1) * 0.5;
      for (let i = 0; i < source.length; i += 3) {
        const x = source[i] - deformer.center.x;
        const y = source[i + 1] - deformer.center.y;
        const z = source[i + 2] - deformer.center.z;
        if (isValve) {
          const hingeWeight = THREE.MathUtils.clamp((y / halfY + 1) * 0.5, 0, 1);
          target[i] = source[i] + valveFlex * hingeWeight * (x >= 0 ? 1 : -1);
          target[i + 1] = source[i + 1] - valveFlex * hingeWeight * 0.35;
          target[i + 2] = source[i + 2] + valveFlex * hingeWeight * (z >= 0 ? 0.65 : -0.65);
        } else {
          const angle = twist * THREE.MathUtils.clamp((y / halfY + 1) * 0.5, 0, 1);
          const cos = Math.cos(angle), sin = Math.sin(angle);
          target[i] = deformer.center.x + (x * cos - z * sin) * radial;
          target[i + 1] = deformer.center.y + y * longitudinal;
          target[i + 2] = deformer.center.z + (x * sin + z * cos) * radial;
        }
      }
      deformer.position.needsUpdate = true;
    }

    if (state.clock.elapsedTime - lastNormalUpdate.current > 1 / 30) {
      lastNormalUpdate.current = state.clock.elapsedTime;
      for (const deformer of deformers) deformer.mesh.geometry.computeVertexNormals();
    }

    if (state.clock.elapsedTime - lastUiUpdate.current > 0.12) {
      lastUiUpdate.current = state.clock.elapsedTime;
      const phaseName: PhaseName = phase < 0.375 ? "Ventricular systole" : phase < 0.875 ? "Diastole" : "Atrial systole";
      onPhaseChange(Math.round(phase * 100), phaseName);
    }
  });

  return (
    <group scale={bounds.scale} position={bounds.position}>
      <group ref={pulseGroup}>
      <primitive
        object={model}
        onClick={(event: ThreeEvent<MouseEvent>) => {
          event.stopPropagation();
          let object: THREE.Object3D | null = event.object;
          while (object && !(object instanceof THREE.Mesh)) object = object.parent;
          if (!object) return;
          const id = getStructureId(object);
          if (palette[id]) onSelect(id);
        }}
      />
      {(["right-atrium", "left-atrium", "right-ventricle", "left-ventricle"] as const).map((id) => {
        const region = regions[id];
        const chamber = id.includes("ventricle") ? "ventricle" : "atrium";
        const canShow = !isolateSelected || selected === id;
        return region && canShow && visibleIds.has(id) ? <BloodPool key={id} region={region} chamber={chamber} color={id.startsWith("right-") ? "#477fa5" : "#a44850"} phaseRef={phaseRef} /> : null;
      })}
      {!isolateSelected && flowStreams.map((stream, index) => (
        visibleIds.has(stream.from) && visibleIds.has(stream.to)
          ? <FlowStream key={stream.from + stream.to} curve={stream.curve} color={stream.color} radius={stream.radius} mode={stream.mode} phaseRef={phaseRef} />
          : null
      ))}
      </group>
    </group>
  );
}

function CameraRig({ autoRotate, resetViewKey }: { autoRotate: boolean; resetViewKey: number }) {
  const controls = useRef<any>(null);
  const { camera } = useThree();

  useEffect(() => {
    camera.position.set(0, 0, 5.1);
    controls.current?.target.set(0, 0, 0);
    controls.current?.update();
  }, [camera, resetViewKey]);

  return (
    <OrbitControls
      ref={controls}
      enableDamping
      dampingFactor={0.075}
      enablePan={false}
      minDistance={2.8}
      maxDistance={9}
      autoRotate={autoRotate}
      autoRotateSpeed={0.8}
      rotateSpeed={0.72}
      zoomSpeed={0.8}
      enableZoom
      enableRotate
    />
  );
}

export default function OrganViewer(props: Props) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      shadows
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance", toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.08 }}
      camera={{ position: [0, 0, 5.1], fov: 36, near: 0.1, far: 100 }}
    >
      <color attach="background" args={["#0b1b20"]} />
      <ambientLight intensity={0.32} />
      <hemisphereLight args={["#fff0e4", "#1d3038", 1.15]} />
      <directionalLight position={[-4, 6, 6]} intensity={2.7} color="#fff0df" castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} />
      <directionalLight position={[5, 1, -4]} intensity={1.65} color="#b9ddff" />
      <spotLight position={[0, 5, 3]} angle={0.55} penumbra={0.8} intensity={1.15} color="#d5fff0" />
      <pointLight position={[0, -2.5, 3]} intensity={0.55} color="#e89b83" />
      <HeartMesh
        selected={props.selected}
        onSelect={props.onSelect}
        playing={props.playing}
        heartRate={props.heartRate}
        isolateSelected={props.isolateSelected}
        visibleStructureIds={props.visibleStructureIds}
        onPhaseChange={props.onPhaseChange}
      />
      <ContactShadows position={[0, -1.42, 0]} opacity={0.34} scale={3.7} blur={2.4} far={2.5} resolution={256} />
      <CameraRig autoRotate={props.autoRotate} resetViewKey={props.resetViewKey} />
    </Canvas>
  );
}

useGLTF.preload("/models/heart.glb");
useGLTF.preload("/models/heart-components.glb");
