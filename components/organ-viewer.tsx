"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Html, OrbitControls, PerspectiveCamera } from "@react-three/drei";
import { createContext, Suspense, useContext, useRef } from "react";
import * as THREE from "three";
import type { OrganKey } from "@/lib/organs";

type Props = { organ: OrganKey; selected: string; onSelect: (name: string) => void; playing: boolean };
const LabelsContext = createContext(true);
function Part({name,position,scale,color,selected,onSelect,playing,shape="sphere",rotation=[0,0,0]}:{name:string;position:[number,number,number];scale:[number,number,number];color:string;selected:boolean;onSelect:(s:string)=>void;playing:boolean;shape?:"sphere"|"cylinder"|"capsule";rotation?:[number,number,number]}) {
  const ref=useRef<THREE.Mesh>(null);\n  const showLabels=useContext(LabelsContext);
  useFrame(({clock})=>{if(ref.current){const pulse=playing?1+Math.sin(clock.elapsedTime*2.8)*0.025:1;ref.current.scale.set(scale[0]*pulse,scale[1]*pulse,scale[2]*pulse);}});
  return <mesh ref={ref} position={position} rotation={rotation} onClick={e=>{e.stopPropagation();onSelect(name);}} castShadow receiveShadow>
    {shape==="cylinder"?<cylinderGeometry args={[scale[0],scale[0],scale[1]*2,24]}/>:<sphereGeometry args={[1,32,24]}/>}
    <meshStandardMaterial color={selected?"#f6bd72":color} roughness={0.48} emissive={selected?"#9b5422":"#000000"} emissiveIntensity={selected?0.18:0}/>
  </mesh>;
}
function HeartModel({selected,onSelect,playing}:{selected:string;onSelect:(s:string)=>void;playing:boolean}) {
  const p=(name:string,pos:[number,number,number],scale:[number,number,number],color:string)=><Part key={name} name={name} position={pos} scale={scale} color={color} selected={selected===name} onSelect={onSelect} playing={playing}/>;
  return <group rotation={[0.12,0,-0.12]} scale={1.12}>
    {p("Left ventricle",[0.28,-0.48,0],[0.42,0.58,0.36],"#b52f42")}
    {p("Right ventricle",[-0.3,-0.48,0.02],[0.39,0.55,0.34],"#d45a63")}
    {p("Left atrium",[0.3,0.35,0],[0.34,0.34,0.31],"#d85d69")}
    {p("Right atrium",[-0.3,0.35,0.02],[0.34,0.34,0.31],"#e07a80")}
    {p("Septum",[0,-0.2,0.31],[0.075,0.72,0.06],"#f1a3a0")}
    {p("Aorta",[0.08,0.95,0],[0.14,0.58,0.14],"#d75a3e")}
    {p("Pulmonary artery",[-0.38,0.92,0],[0.13,0.48,0.13],"#548eb8")}
    {p("Valves",[0,-0.02,0.38],[0.18,0.12,0.06],"#e9c78b")}
    <mesh position={[0.08,1.18,0]} rotation={[0,0,Math.PI/2]}><torusGeometry args={[0.2,0.075,12,32,Math.PI*1.5]}/><meshStandardMaterial color="#d75a3e"/></mesh>
  </group>;
}
function LungsModel({selected,onSelect,playing}:{selected:string;onSelect:(s:string)=>void;playing:boolean}) {
  return <group>
    <Part name="Trachea" position={[0,1.02,0]} scale={[0.12,0.56,0.12]} color="#e4b69b" selected={selected==="Trachea"} onSelect={onSelect} playing={playing}/>
    <Part name="Primary bronchi" position={[0,0.35,0]} scale={[0.5,0.1,0.12]} color="#d5a28a" selected={selected==="Primary bronchi"} onSelect={onSelect} playing={playing}/>
    <Part name="Right lung" position={[-0.65,-0.1,0]} scale={[0.55,0.95,0.42]} color="#c96f78" selected={selected==="Right lung"} onSelect={onSelect} playing={playing}/>
    <Part name="Left lung" position={[0.65,-0.1,0]} scale={[0.52,0.9,0.4]} color="#d9868a" selected={selected==="Left lung"} onSelect={onSelect} playing={playing}/>
    <Part name="Bronchioles" position={[-0.68,-0.05,0.38]} scale={[0.28,0.38,0.06]} color="#f2b0a6" selected={selected==="Bronchioles"} onSelect={onSelect} playing={playing}/>
    <Part name="Alveoli" position={[0.72,-0.52,0.36]} scale={[0.28,0.25,0.1]} color="#f0b4a8" selected={selected==="Alveoli"} onSelect={onSelect} playing={playing}/>
    <Part name="Diaphragm" position={[0,-1.08,0]} scale={[1.1,0.15,0.4]} color="#bd8c72" selected={selected==="Diaphragm"} onSelect={onSelect} playing={playing}/>
  </group>;
}
function KidneyModel({selected,onSelect,playing}:{selected:string;onSelect:(s:string)=>void;playing:boolean}) {
  return <group rotation={[0,0,-0.25]}>
    <Part name="Renal cortex" position={[0,0,0]} scale={[0.86,1.12,0.45]} color="#a9474c" selected={selected==="Renal cortex"} onSelect={onSelect} playing={playing}/>
    <Part name="Renal medulla" position={[0.02,0,0.35]} scale={[0.65,0.88,0.18]} color="#d47772" selected={selected==="Renal medulla"} onSelect={onSelect} playing={playing}/>
    {Array.from({length:7},(_,i)=><Part key={i} name="Renal medulla" position={[-0.42+i*0.14,-0.5+(i%2)*0.12,0.52]} scale={[0.09,0.27,0.07]} color="#f0b2a0" selected={selected==="Renal medulla"} onSelect={onSelect} playing={playing}/>)}
    <Part name="Renal pelvis" position={[0.55,-0.02,0.4]} scale={[0.25,0.3,0.12]} color="#e6c29a" selected={selected==="Renal pelvis"} onSelect={onSelect} playing={playing}/>
    <Part name="Ureter" position={[0.62,-0.78,0.35]} scale={[0.09,0.62,0.08]} color="#e6c29a" selected={selected==="Ureter"} onSelect={onSelect} playing={playing}/>
    <Part name="Glomerulus" position={[-0.5,0.45,0.52]} scale={[0.14,0.14,0.08]} color="#e8a8a1" selected={selected==="Glomerulus"} onSelect={onSelect} playing={playing}/>
    <Part name="Bowman's capsule" position={[-0.5,0.45,0.56]} scale={[0.22,0.22,0.04]} color="#f4d0b5" selected={selected==="Bowman's capsule"} onSelect={onSelect} playing={playing}/>
    <Part name="Loop of Henle" position={[-0.3,-0.3,0.5]} scale={[0.12,0.5,0.05]} color="#e7a48c" selected={selected==="Loop of Henle"} onSelect={onSelect} playing={playing}/>
    <Part name="Collecting duct" position={[0.22,-0.3,0.54]} scale={[0.08,0.65,0.05]} color="#f2d4ae" selected={selected==="Collecting duct"} onSelect={onSelect} playing={playing}/>
  </group>;
}
function SkinModel({selected,onSelect,playing}:{selected:string;onSelect:(s:string)=>void;playing:boolean}) {
  return <group rotation={[0.08,0,-0.12]}>
    <Part name="Epidermis" position={[0,0.65,0]} scale={[1.25,0.25,0.42]} color="#e9b18e" selected={selected==="Epidermis"} onSelect={onSelect} playing={playing}/>
    <Part name="Dermis" position={[0,0,0]} scale={[1.25,0.58,0.42]} color="#d88778" selected={selected==="Dermis"} onSelect={onSelect} playing={playing}/>
    <Part name="Hypodermis" position={[0,-0.72,0]} scale={[1.25,0.42,0.42]} color="#e7c37e" selected={selected==="Hypodermis"} onSelect={onSelect} playing={playing}/>
    <Part name="Hair follicle" position={[-0.55,0.55,0.28]} scale={[0.09,0.85,0.08]} color="#604538" selected={selected==="Hair follicle"} onSelect={onSelect} playing={playing} rotation={[0,0,-0.18]}/>
    <Part name="Sweat gland" position={[0.48,-0.1,0.32]} scale={[0.18,0.28,0.08]} color="#5f9fb0" selected={selected==="Sweat gland"} onSelect={onSelect} playing={playing}/>
    <Part name="Sebaceous gland" position={[-0.42,0.25,0.34]} scale={[0.2,0.12,0.08]} color="#e6cf83" selected={selected==="Sebaceous gland"} onSelect={onSelect} playing={playing}/>
    <Part name="Blood vessels" position={[0.1,-0.4,0.3]} scale={[0.75,0.07,0.06]} color="#a93f50" selected={selected==="Blood vessels"} onSelect={onSelect} playing={playing}/>
    <Part name="Sensory receptors" position={[0.8,0.35,0.35]} scale={[0.12,0.12,0.08]} color="#f3d5aa" selected={selected==="Sensory receptors"} onSelect={onSelect} playing={playing}/>
  </group>;
}
function Model({organ,selected,onSelect,playing}:{organ:OrganKey;selected:string;onSelect:(s:string)=>void;playing:boolean}) {
  return <group>{organ==="heart"?<HeartModel selected={selected} onSelect={onSelect} playing={playing}/>:organ==="lungs"?<LungsModel selected={selected} onSelect={onSelect} playing={playing}/>:organ==="kidney"?<KidneyModel selected={selected} onSelect={onSelect} playing={playing}/>:<SkinModel selected={selected} onSelect={onSelect} playing={playing}/>}</group>;
}
export default function OrganViewer({organ,selected,onSelect,playing,showLabels=true}:Props & {showLabels?:boolean}) {
  return <Canvas shadows dpr={[1,1.7]} gl={{antialias:true,alpha:true}} onPointerMissed={()=>{}}>
    <PerspectiveCamera makeDefault position={[0,0,5.1]} fov={42}/>
    <ambientLight intensity={1.3}/><directionalLight position={[3,4,5]} intensity={2.1} castShadow/><pointLight position={[-3,-2,3]} intensity={0.8} color="#70a9bf"/>
    <LabelsContext.Provider value={showLabels}><Suspense fallback={null}><Model organ={organ} selected={selected} onSelect={onSelect} playing={playing}/><Environment preset="city"/></Suspense></LabelsContext.Provider>
    <OrbitControls makeDefault enablePan enableZoom minDistance={2.5} maxDistance={8} autoRotate={playing} autoRotateSpeed={0.65}/>
    <mesh position={[0,-1.65,-1]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[2.2,64]}/><meshBasicMaterial color="#142329" transparent opacity={0.25}/></mesh>
  </Canvas>;
}