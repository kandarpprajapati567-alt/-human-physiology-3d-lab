"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { Activity, Atom, BookOpen, ChevronRight, CircleHelp, HeartPulse, Play, RotateCcw, Search, Sparkles, Gauge, Waves, ScanEye, Rotate3D, Focus, Maximize2, Minimize2 } from "lucide-react";
import { organs } from "@/lib/organs";

const OrganViewer = dynamic(() => import("@/components/organ-viewer"), {
  ssr: false,
  loading: () => <div className="viewer-loading"><div className="loader" />Loading the anatomical heart mesh…</div>
});

type PhaseName = "Atrial systole" | "Ventricular systole" | "Diastole";
type StructureView = "external" | "internal" | "all";
type StudyTab = "anatomy" | "function" | "ecg";

const externalStructureIds = new Set(["right-atrium", "left-atrium", "ventricular-wall", "ascending-aorta", "aortic-arch", "pulmonary-trunk", "superior-vena-cava", "left-coronary", "right-coronary", "inferior-vena-cava", "right-superior-pulmonary-vein", "right-inferior-pulmonary-vein", "left-superior-pulmonary-vein", "left-inferior-pulmonary-vein"]);
const internalStructureIds = new Set(["right-ventricle", "left-ventricle", "tricuspid-anterior-leaflet", "tricuspid-posterior-leaflet", "tricuspid-septal-leaflet", "mitral-anterior-leaflet", "mitral-posterior-leaflet", "pulmonary-left-anterior-cusp", "pulmonary-right-anterior-cusp", "pulmonary-posterior-cusp", "aortic-right-posterior-cusp", "aortic-anterior-cusp", "aortic-left-posterior-cusp", "right-ventricle-anterior-papillary-muscle", "right-ventricle-posterior-papillary-muscle", "right-ventricle-septal-papillary-muscle", "left-ventricle-lateral-papillary-muscle"]);

export default function PhysiologyLab() {
  const [selected, setSelected] = useState("left-ventricle");
  const [playing, setPlaying] = useState(true);
  const [query, setQuery] = useState("");
  const [heartRate, setHeartRate] = useState(72);
  const [strokeVolume, setStrokeVolume] = useState(70);
  const [phase, setPhase] = useState<PhaseName>("Ventricular systole");
  const [phaseProgress, setPhaseProgress] = useState(12);
  const [autoRotate, setAutoRotate] = useState(false);
  const [isolateSelected, setIsolateSelected] = useState(false);
  const [resetViewKey, setResetViewKey] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [structureView, setStructureView] = useState<StructureView>("all");
  const [studyTab, setStudyTab] = useState<StudyTab>("anatomy");
  useEffect(() => {
    if (!expanded) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") setExpanded(false); };
    window.addEventListener("keydown", closeOnEscape);
    return () => { document.body.style.overflow = previousOverflow; window.removeEventListener("keydown", closeOnEscape); };
  }, [expanded]);
  const organ = organs.heart;
  const visibleIds = useMemo(
    () => structureView === "external" ? Array.from(externalStructureIds)
      : structureView === "internal" ? Array.from(internalStructureIds)
      : organ.structures.map(s => s.id),
    [structureView, organ.structures]
  );
  const structures = useMemo(
    () => organ.structures.filter(s =>
      visibleIds.includes(s.id) && s.name.toLowerCase().includes(query.toLowerCase())
    ),
    [organ.structures, query, visibleIds]
  );
  useEffect(() => {
    if (structures.length > 0 && !structures.some(s => s.id === selected)) {
      setSelected(structures[0].id);
    }
  }, [structures, selected]);
  const detail = structures.find(s => s.id === selected) ?? structures[0] ?? organ.structures[0];
  const cardiacOutput = (heartRate * strokeVolume / 1000).toFixed(2);
  const isVentricularSystole = phase === "Ventricular systole";
  const valveStatus = isVentricularSystole
    ? { av: "Closed", semilunar: "Open", flow: "Ventricular ejection" }
    : phase === "Atrial systole"
      ? { av: "Open", semilunar: "Closed", flow: "Atrial contraction · final ventricular filling" }
      : { av: "Open", semilunar: "Closed", flow: "Passive ventricular filling" };
  const ecgPath = useMemo(() => {
    const gaussian = (x: number, mean: number, width: number) => Math.exp(-Math.pow((x - mean) / width, 2) / 2);
    return Array.from({ length: 481 }, (_, i) => {
      const x = i / 480;
      const y = 72 - 13 * gaussian(x, 0.29, 0.035) + 7 * gaussian(x, 0.385, 0.012) - 48 * gaussian(x, 0.405, 0.009) + 13 * gaussian(x, 0.428, 0.012) - 19 * gaussian(x, 0.63, 0.075);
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
          <OrganViewer organ="heart" selected={selected} onSelect={setSelected} playing={playing} heartRate={heartRate} autoRotate={autoRotate} isolateSelected={isolateSelected} visibleStructureIds={visibleIds} resetViewKey={resetViewKey} onPhaseChange={(progress, name) => { setPhaseProgress(progress); setPhase(name); }}/>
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
        <div className="viewer-caption"><span><i className="legend-dot"/> Selected anatomy</span><span className="blood-key"><i className="blood-key-blue"/> Deoxygenated · <i className="blood-key-red"/> Oxygenated</span><span>31 anatomical mesh groups</span></div>
      </div>

      <aside className="info-column">
        <div className="info-card overview-card"><div className="card-kicker"><BookOpen size={14}/> ORGAN OVERVIEW</div><h3>{organ.label}</h3><p>{organ.overview}</p><div className="fact-grid"><div><small>PRIMARY ROLE</small><b>{organ.role}</b></div><div><small>LOCATION</small><b>{organ.location}</b></div></div></div>
        <div className="info-card structure-card"><div className="structure-head"><div><div className="card-kicker"><Waves size={14}/> EXPLORE STRUCTURES</div><h3>Anatomical parts</h3></div><span className="count-pill">{organ.structures.length} MESH GROUPS</span></div>
          <div className="search-box"><Search size={15}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Find a structure…" aria-label="Find an anatomical structure"/></div>
          <div className="structure-view-tabs" role="tablist" aria-label="Choose heart anatomy"><button role="tab" aria-selected={structureView === "external"} className={structureView === "external" ? "active" : ""} onClick={() => { setStructureView("external"); setSelected("ventricular-wall"); setIsolateSelected(false); }}>External <small>{externalStructureIds.size}</small></button><button role="tab" aria-selected={structureView === "internal"} className={structureView === "internal" ? "active" : ""} onClick={() => { setStructureView("internal"); setSelected("left-ventricle"); setIsolateSelected(false); }}>Internal <small>{internalStructureIds.size}</small></button><button role="tab" aria-selected={structureView === "all"} className={structureView === "all" ? "active" : ""} onClick={() => { setStructureView("all"); setSelected("left-ventricle"); setIsolateSelected(false); }}>All parts <small>{organ.structures.length}</small></button></div><p className="structure-view-note">{structureView === "external" ? "Outer heart walls, great vessels, proximal vena cava and pulmonary vein segments." : structureView === "internal" ? "Chamber surfaces, individual valve leaflets/cusps and papillary muscles. Septa and chordae are not separate meshes." : "All 31 selectable anatomical mesh groups. Select a part to highlight it in 3D."}</p><div className="structure-list">{structures.map((s,i) => <button key={s.id} onClick={() => setSelected(s.id)} className={selected === s.id ? "structure-item selected" : "structure-item"}><span className="structure-index">{String(i+1).padStart(2,"0")}</span><span>{s.name}</span><ChevronRight size={15}/></button>)}{structures.length===0 && <p className="empty-search">No matching structures.</p>}</div>
          <div className="detail-box"><span className="detail-label">SELECTED STRUCTURE</span><h4>{detail.name}</h4><p>{detail.description}</p><div className="function-label">PHYSIOLOGICAL FUNCTION</div><p>{detail.function}</p><div className="function-label">MODEL SCOPE NOTE</div><p>{detail.note}</p></div>
        </div>
      </aside>
    </section>

    <nav className="study-tabs" aria-label="Heart learning sections">
      <button className={studyTab === "anatomy" ? "active" : ""} onClick={() => setStudyTab("anatomy")}>3D Anatomy</button>
      <button className={studyTab === "function" ? "active" : ""} onClick={() => setStudyTab("function")}>Heart Function</button>
      <button className={studyTab === "ecg" ? "active" : ""} onClick={() => setStudyTab("ecg")}>ECG</button>
    </nav>
    {studyTab === "function" && <section className="simulation-panel">
      <div className="simulation-heading"><div><span className="eyebrow"><HeartPulse size={13}/> HEART FUNCTION</span><h3>Watch the three-phase cardiac cycle</h3><p>Adjust the heart rate and stroke volume to explore the basic pumping cycle.</p></div><span className={playing ? "simulation-state running" : "simulation-state"}><span className="live-dot"/>{playing ? "BEATING" : "PAUSED"}</span></div>
      <div className="simulation-grid">
        <div className="control-group"><label htmlFor="heart-rate">Heart rate <b>{heartRate} bpm</b></label><input id="heart-rate" type="range" min="40" max="180" step="1" value={heartRate} onChange={e => setHeartRate(Number(e.target.value))}/><div className="range-ends"><span>40</span><span>180 bpm</span></div></div>
        <div className="control-group"><label htmlFor="stroke-volume">Stroke volume <b>{strokeVolume} mL</b></label><input id="stroke-volume" type="range" min="30" max="120" step="1" value={strokeVolume} onChange={e => setStrokeVolume(Number(e.target.value))}/><div className="range-ends"><span>30</span><span>120 mL</span></div></div>
        <div className="output-card"><span className="card-kicker"><Gauge size={13}/> CARDIAC OUTPUT</span><strong>{cardiacOutput}<small> L/min</small></strong><span className="output-formula">HR × SV ÷ 1000</span></div>
      </div>
      <div className="phase-row"><div><span className="detail-label">CURRENT PHASE</span><b>{playing ? phase : "Paused"}</b></div><div className="phase-track"><span style={{width: phaseProgress + "%"}}/></div><span className="phase-percent">{phaseProgress}%</span></div>
      <div className="flow-sequence"><span className="detail-label">BLOOD FLOW · {valveStatus.flow.toUpperCase()}</span><p>Body tissues <i>→</i> SVC / IVC <i>→</i> Right atrium <i>→</i> Tricuspid valve <i>→</i> Right ventricle <i>→</i> Pulmonary valve <i>→</i> Pulmonary arteries <i>→</i> Lungs <i>→</i> Pulmonary veins <i>→</i> Left atrium <i>→</i> Mitral valve <i>→</i> Left ventricle <i>→</i> Aortic valve <i>→</i> Aorta <i>→</i> Body tissues</p>
      <div className="blood-flow-visual" role="img" aria-label="Animated schematic of deoxygenated blood travelling from the body through the right heart to the lungs, then oxygenated blood returning through the left heart to the body">
        <div className="blood-flow-track venous"><span className="blood-flow-pulse"/></div>
        <div className="blood-flow-track arterial"><span className="blood-flow-pulse"/></div>
        <div className="blood-flow-stops"><span>BODY</span><span>RIGHT HEART</span><span className="lungs-stop">LUNGS · O₂</span><span>LEFT HEART</span><span>BODY</span></div>
        <div className="blood-flow-legend"><span><i className="venous-dot"/> Deoxygenated blood</span><span><i className="arterial-dot"/> Oxygenated blood</span></div>
      </div>
    </div>
      <div className="valve-grid"><div><span className="detail-label">TRICUSPID + MITRAL (AV)</span><b>{valveStatus.av}</b></div><div><span className="detail-label">PULMONARY + AORTIC</span><b>{valveStatus.semilunar}</b></div></div>
      <p className="simulation-disclaimer">Teaching cycle timing is simplified: ventricular systole ≈37.5%, diastole ≈50% and atrial systole ≈12.5% of one cycle. Actual phase durations vary with heart rate and physiology.</p>
      <p className="simulation-disclaimer">Valve leaflets and semilunar cusps receive subtle phase-linked flex to illustrate opening and closure; this is not a hinge, pressure or chordae-tension simulation.</p>
      <p className="simulation-disclaimer">3D blood pools fill and empty with the cycle, while coloured particles travel through the chamber-to-vessel routes. This is an illustrative overlay driven by anatomical mesh bounds, not computational fluid dynamics or measured intracardiac pressure/volume. Original BodyParts3D tissue colours are preserved.</p>
    </section>}
    {studyTab === "ecg" && <section className="ecg-panel">
      <div className="ecg-heading"><div><span className="eyebrow"><Activity size={13}/> ELECTRICAL ACTIVITY</span><h3>ECG · P–QRS–T</h3><p>Illustrative waveform paced by the selected heart rate. Not a patient ECG or diagnostic tracing.</p></div><div className="ecg-rate"><strong>{heartRate}</strong><span>BPM</span></div></div>
      <div className="ecg-chart" role="img" aria-label="Illustrative ECG waveform showing P wave, QRS complex and T wave"><div className="ecg-grid"/><svg viewBox="0 0 600 120" preserveAspectRatio="none" aria-hidden="true"><path className="ecg-trace" d={ecgPath}/><path className="ecg-trace-active" d={ecgPath} pathLength="1000" strokeDasharray={phaseProgress * 10 + " 1000"}/><line className="ecg-cursor" x1={phaseProgress * 6} x2={phaseProgress * 6} y1="8" y2="108"/></svg><div className="ecg-labels"><span style={{left:"29%"}}>P</span><span style={{left:"40.5%"}}>QRS</span><span style={{left:"63%"}}>T</span></div></div>
      <div className="ecg-legend"><span><i className="ecg-dot"/> P · Atrial depolarisation</span><span>QRS · Ventricular depolarisation</span><span>T · Ventricular repolarisation</span></div>
      <div className="conduction-strip"><span className="detail-label">CARDIAC CONDUCTION PATHWAY</span><p><b>SA node</b><i>→</i><b>AV node</b><i>→</i><b>Bundle of His</b><i>→</i><b>Right + left bundle branches</b><i>→</i><b>Purkinje fibres</b></p><small>Electrical pathway is an educational sequence; these structures are not currently modelled as 3D anatomy.</small></div>
      <p className="simulation-disclaimer">Educational waveform only. Do not use for diagnosis.</p>
    </section>}
    <footer><span>ANATOMICA <b>•</b> LEARN THE BODY BY EXPLORING IT</span><span>BodyParts3D attribution in model credits · Educational use only</span></footer>
  </main>;
}
