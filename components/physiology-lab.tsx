"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { Activity, Atom, BookOpen, ChevronRight, CircleHelp, HeartPulse, Play, RotateCcw, Search, Sparkles, Gauge, Waves, ScanEye, Rotate3D, Focus, Maximize2, Minimize2 } from "lucide-react";
import { organs } from "@/lib/organs";

const OrganViewer = dynamic(() => import("@/components/organ-viewer"), {
  ssr: false,
  loading: () => <div className="viewer-loading"><div className="loader" />Loading the anatomical heart mesh…</div>
});

type PhaseName = "Ventricular systole" | "Diastole";
type StructureView = "external" | "internal" | "all";

const externalStructureIds = new Set(["ascending-aorta", "aortic-arch", "pulmonary-trunk", "superior-vena-cava", "left-coronary", "right-coronary"]);
const internalStructureIds = new Set(["right-atrium", "left-atrium", "ventricular-wall", "right-ventricle", "left-ventricle"]);

export default function PhysiologyLab() {
  const [selected, setSelected] = useState("left-ventricle");
  const [playing, setPlaying] = useState(true);
  const [query, setQuery] = useState("");
  const [heartRate, setHeartRate] = useState(72);
  const [strokeVolume, setStrokeVolume] = useState(70);
  const [phase, setPhase] = useState<PhaseName>("Diastole");
  const [phaseProgress, setPhaseProgress] = useState(0);
  const [autoRotate, setAutoRotate] = useState(false);
  const [isolateSelected, setIsolateSelected] = useState(false);
  const [resetViewKey, setResetViewKey] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [structureView, setStructureView] = useState<StructureView>("all");
  useEffect(() => {
    if (!expanded) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") setExpanded(false); };
    window.addEventListener("keydown", closeOnEscape);
    return () => { document.body.style.overflow = previousOverflow; window.removeEventListener("keydown", closeOnEscape); };
  }, [expanded]);
  const organ = organs.heart;
  const structures = useMemo(
    () => organ.structures.filter(s => s.name.toLowerCase().includes(query.toLowerCase())),
    [query]
  );
  const detail = organ.structures.find(s => s.id === selected) ?? organ.structures[0];
  const cardiacOutput = (heartRate * strokeVolume / 1000).toFixed(2);
  const ecgPath = useMemo(() => {
    const gaussian = (x: number, mean: number, width: number) => Math.exp(-Math.pow((x - mean) / width, 2) / 2);
    return Array.from({ length: 481 }, (_, i) => {
      const x = i / 480;
      const y = 72 - 13 * gaussian(x, 0.18, 0.035) + 7 * gaussian(x, 0.385, 0.012) - 48 * gaussian(x, 0.405, 0.009) + 13 * gaussian(x, 0.428, 0.012) - 19 * gaussian(x, 0.69, 0.075);
      return `${i === 0 ? "M" : "L"}${(x * 600).toFixed(1)},${y.toFixed(1)}`;
    }).join(" ");
  }, []);

  return <main className="app-shell">
    <header className="topbar">
      <a className="brand" href="#"><span className="brand-mark"><Atom size={21}/></span><span>ANATOMICA<span className="brand-sub"> / HUMAN PHYSIOLOGY LAB</span></span></a>
      <div className="top-meta"><span className="live-dot"/> ANATOMICAL SIMULATION ENVIRONMENT <span className="version">BETA 02</span></div>
      <button className="help-button" title="About this lab" aria-label="About this lab"><CircleHelp size={18}/></button>
    </header>

    <section className="welcome-row">
      <div><div className="eyebrow"><Sparkles size={13}/> BAMS PHYSIOLOGY • INTERACTIVE LAB</div><h1>Understand the heart<span>.</span></h1><p>Explore a real anatomical mesh, select its structures and study the cardiac cycle.</p></div>
      <div className="welcome-stat"><Activity size={18}/><div><b>01</b><small>VERIFIED 3D ORGAN</small></div><i/></div>
    </section>

    <nav className="organ-tabs" aria-label="Organ modules">
      {(Object.keys(organs) as (keyof typeof organs)[]).map(key => {
        const item = organs[key];
        const Icon = item.icon;
        const available = key === "heart";
        return <button key={key} disabled={!available} aria-current={available ? "page" : undefined} className={available ? "organ-tab active" : "organ-tab unavailable"}>
          <Icon size={17}/><span>{item.label}</span><small>{available ? "ANATOMY + SIMULATION" : "IN DEVELOPMENT"}</small>
        </button>;
      })}
    </nav>

    <section className="workspace">
      <div className="viewer-column">
        <div className="panel-heading"><div><span className="eyebrow">BODY PARTS 3D • CC BY 4.0</span><h2>{organ.title}</h2></div><span className="anatomy-tag"><span className="live-dot"/> REAL ANATOMICAL MESH</span></div>
        <div className={expanded ? "viewer-frame expanded" : "viewer-frame"}>
          <div className="viewer-topline"><span>FIG. 01 / HEART</span><span>DRAG TO ROTATE · PINCH TO ZOOM</span><button className="fullscreen-toggle" onClick={() => setExpanded(v => !v)} aria-label={expanded ? "Exit full screen viewer" : "Open full screen viewer"} title={expanded ? "Exit full screen" : "Full screen"}>{expanded ? <><Minimize2 size={16}/><span>Exit</span></> : <><Maximize2 size={16}/><span>Full screen</span></>}</button></div>
          <OrganViewer organ="heart" selected={selected} onSelect={setSelected} playing={playing} heartRate={heartRate} autoRotate={autoRotate} isolateSelected={isolateSelected} resetViewKey={resetViewKey} onPhaseChange={(progress, name) => { setPhaseProgress(progress); setPhase(name); }}/>
          <div className="viewer-tools" aria-label="3D viewer tools">
            <button className={autoRotate ? "viewer-tool active" : "viewer-tool"} onClick={() => setAutoRotate(v => !v)} aria-pressed={autoRotate} title="Toggle automatic rotation"><Rotate3D size={15}/><span>Auto rotate</span></button>
            <button className={isolateSelected ? "viewer-tool active" : "viewer-tool"} onClick={() => setIsolateSelected(v => !v)} aria-pressed={isolateSelected} title="Show only the selected anatomical structure"><ScanEye size={15}/><span>{isolateSelected ? "Show all" : "Isolate part"}</span></button>
            <button className="viewer-tool" onClick={() => { setResetViewKey(v => v + 1); setAutoRotate(false); }} title="Reset camera position"><RotateCcw size={15}/><span>Reset view</span></button>
          </div>
          <div className="viewer-controls">
            <button onClick={() => setPlaying(v => !v)}><span className={playing ? "control-pulse" : ""}>{playing ? <Activity size={15}/> : <Play size={15}/>}</span>{playing ? "Pause cycle" : "Play cycle"}</button>
            <button onClick={() => { setSelected("left-ventricle"); setIsolateSelected(false); }}><Focus size={15}/>Reset selection</button>
          </div>
        </div>
        <div className="viewer-caption"><span><i className="legend-dot"/> Selected anatomical structure</span><span>BodyParts3D mesh · 2.52 MB</span></div>
      </div>

      <aside className="info-column">
        <div className="info-card overview-card"><div className="card-kicker"><BookOpen size={14}/> ORGAN OVERVIEW</div><h3>{organ.label}</h3><p>{organ.overview}</p><div className="fact-grid"><div><small>PRIMARY ROLE</small><b>{organ.role}</b></div><div><small>LOCATION</small><b>{organ.location}</b></div></div></div>
        <div className="info-card structure-card"><div className="structure-head"><div><div className="card-kicker"><Waves size={14}/> EXPLORE STRUCTURES</div><h3>Anatomical parts</h3></div><span className="count-pill">{organ.structures.length} MESH GROUPS</span></div>
          <div className="search-box"><Search size={15}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Find a structure…" aria-label="Find an anatomical structure"/></div>
          <div className="structure-view-tabs" role="tablist" aria-label="Anatomical view"><button role="tab" aria-selected={structureView === "external"} className={structureView === "external" ? "active" : ""} onClick={() => setStructureView("external")}>External <small>6</small></button><button role="tab" aria-selected={structureView === "internal"} className={structureView === "internal" ? "active" : ""} onClick={() => setStructureView("internal")}>Internal <small>5</small></button><button role="tab" aria-selected={structureView === "all"} className={structureView === "all" ? "active" : ""} onClick={() => setStructureView("all")}>All parts <small>11</small></button></div><p className="structure-view-note">{structureView === "external" ? "Surface vessels and coronary arteries included in this mesh." : structureView === "internal" ? "Chamber walls and ventricular cavity surfaces included in this mesh." : "All selectable mesh groups. Select a part to highlight it in 3D."}</p><div className="structure-list">{structures.map((s,i) => <button key={s.id} onClick={() => setSelected(s.id)} className={selected === s.id ? "structure-item selected" : "structure-item"}><span className="structure-index">{String(i+1).padStart(2,"0")}</span><span>{s.name}</span><ChevronRight size={15}/></button>)}{structures.length===0 && <p className="empty-search">No matching structures.</p>}</div>
          <div className="detail-box"><span className="detail-label">SELECTED STRUCTURE</span><h4>{detail.name}</h4><p>{detail.description}</p><div className="function-label">PHYSIOLOGICAL FUNCTION</div><p>{detail.function}</p><div className="function-label">MODEL SCOPE NOTE</div><p>{detail.note}</p></div>
        </div>
      </aside>
    </section>

    <section className="simulation-panel">
      <div className="simulation-heading"><div><span className="eyebrow"><HeartPulse size={13}/> PHYSIOLOGY IN ACTION</span><h3>Cardiac cycle simulator</h3><p>A simplified teaching model of ventricular contraction and relaxation—not a clinical or research-grade biomechanical simulation.</p></div><span className={playing ? "simulation-state running" : "simulation-state"}><span className="live-dot"/>{playing ? "RUNNING" : "PAUSED"}</span></div>
      <div className="simulation-grid">
        <div className="control-group"><label htmlFor="heart-rate">Heart rate <b>{heartRate} bpm</b></label><input id="heart-rate" type="range" min="40" max="180" step="1" value={heartRate} onChange={e => setHeartRate(Number(e.target.value))}/><div className="range-ends"><span>40 bpm</span><span>180 bpm</span></div></div>
        <div className="control-group"><label htmlFor="stroke-volume">Stroke volume <b>{strokeVolume} mL/beat</b></label><input id="stroke-volume" type="range" min="30" max="120" step="1" value={strokeVolume} onChange={e => setStrokeVolume(Number(e.target.value))}/><div className="range-ends"><span>30 mL</span><span>120 mL</span></div></div>
        <div className="output-card"><span className="card-kicker"><Gauge size={13}/> CALCULATED CARDIAC OUTPUT</span><strong>{cardiacOutput}<small> L/min</small></strong><span className="output-formula">HR × SV ÷ 1000</span></div>
      </div>
      <div className="phase-row"><div><span className="detail-label">CURRENT PHASE</span><b>{playing ? phase : "Paused"}</b></div><div className="phase-track"><span style={{width: phaseProgress + "%"}}/></div><span className="phase-percent">{phaseProgress}%</span></div>
      <div className="flow-sequence"><span className="detail-label">BLOOD FLOW SEQUENCE</span><p>Right atrium <i>→</i> Right ventricle <i>→</i> Pulmonary trunk <i>→</i> Lungs <i>→</i> Pulmonary veins <i>→</i> Left atrium <i>→</i> Left ventricle <i>→</i> Aorta</p></div>
      <p className="simulation-disclaimer">Default values are illustrative teaching inputs. Cardiac output is calculated from the two selected inputs; it is not measured from a person. Valve motion, pressure curves, electrical conduction and fluid dynamics are not simulated in this version.</p>
    </section>

    <section className="ecg-panel">
      <div className="ecg-heading">
        <div><span className="eyebrow"><Activity size={13}/> ELECTRICAL ACTIVITY</span><h3>Electrocardiogram · Lead II</h3><p>A generated teaching waveform paced by the selected heart rate. It illustrates the P–QRS–T pattern; it is not a patient ECG or diagnostic tracing.</p></div>
        <div className="ecg-rate"><strong>{heartRate}</strong><span>BPM</span></div>
      </div>
      <div className="ecg-chart" role="img" aria-label="Illustrative ECG waveform with P wave, QRS complex and T wave. The marker follows the cardiac-cycle simulator.">
        <div className="ecg-grid"/>
        <svg viewBox="0 0 600 120" preserveAspectRatio="none" aria-hidden="true">
          <path className="ecg-trace" d={ecgPath}/>
          <path className="ecg-trace-active" d={ecgPath} pathLength="1000" strokeDasharray={phaseProgress * 10 + " 1000"}/>
          <line className="ecg-cursor" x1={phaseProgress * 6} x2={phaseProgress * 6} y1="8" y2="108"/>
        </svg>
        <div className="ecg-labels"><span style={{left:"18%"}}>P</span><span style={{left:"40.5%"}}>QRS</span><span style={{left:"69%"}}>T</span></div>
      </div>
      <div className="ecg-legend"><span><i className="ecg-dot"/> P · Atrial depolarisation</span><span>QRS · Ventricular depolarisation</span><span>T · Ventricular repolarisation</span></div>
      <p className="simulation-disclaimer">Educational waveform only. Real ECG morphology varies with lead placement, physiology and clinical context. This synthetic trace must not be used for diagnosis.</p>
    </section>

    <footer><span>ANATOMICA <b>•</b> LEARN THE BODY BY EXPLORING IT</span><span>BodyParts3D attribution in model credits · Educational use only</span></footer>
  </main>;
}
