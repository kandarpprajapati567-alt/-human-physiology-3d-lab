"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { Activity, Atom, BookOpen, ChevronRight, CircleHelp, HeartPulse, Play, RotateCcw, Search, Sparkles, Gauge, Waves, ScanEye, Rotate3D, Focus, Maximize2, Minimize2, Thermometer, Droplets } from "lucide-react";
import { organs, type OrganKey } from "@/lib/organs";

const OrganViewer = dynamic(() => import("@/components/organ-viewer"), {
  ssr: false,
  loading: () => <div className="viewer-loading"><div className="loader" />Loading anatomical model…</div>
});

type PhaseName = "Atrial systole" | "Ventricular systole" | "Diastole";
type RespiratoryPhase = "Inspiration" | "Expiration";
type StructureView = "external" | "internal" | "all";
type StudyTab = "anatomy" | "function" | "ecg";
type ModelTestResult = { total: number; loaded: number; meshCount: number; missing: string[] };

const structureViews: Record<OrganKey, { external: Set<string>; internal: Set<string> }> = {
  heart: {
    external: new Set(["right-atrium", "left-atrium", "ventricular-wall", "ascending-aorta", "aortic-arch", "pulmonary-trunk", "superior-vena-cava", "left-coronary", "right-coronary", "inferior-vena-cava", "right-superior-pulmonary-vein", "right-inferior-pulmonary-vein", "left-superior-pulmonary-vein", "left-inferior-pulmonary-vein"]),
    internal: new Set(["right-atrium", "left-atrium", "ventricular-wall", "right-ventricle", "left-ventricle", "tricuspid-anterior-leaflet", "tricuspid-posterior-leaflet", "tricuspid-septal-leaflet", "mitral-anterior-leaflet", "mitral-posterior-leaflet", "pulmonary-left-anterior-cusp", "pulmonary-right-anterior-cusp", "pulmonary-posterior-cusp", "aortic-right-posterior-cusp", "aortic-anterior-cusp", "aortic-left-posterior-cusp", "right-ventricle-anterior-papillary-muscle", "right-ventricle-posterior-papillary-muscle", "right-ventricle-septal-papillary-muscle", "left-ventricle-lateral-papillary-muscle"])
  },
  lungs: {
    external: new Set(["right-upper-lobe", "right-middle-lobe", "right-lower-lobe", "left-upper-lobe", "left-lower-lobe"]),
    internal: new Set(["trachea", "right-main-bronchus", "left-main-bronchus", "right-pulmonary-artery", "left-pulmonary-artery", "right-superior-pulmonary-vein", "right-inferior-pulmonary-vein", "left-superior-pulmonary-vein", "left-inferior-pulmonary-vein", "alveoli-inset"])
  },
  kidney: {
    external: new Set(["right-kidney", "left-kidney", "right-renal-artery", "left-renal-artery", "right-ureter", "left-ureter", "urinary-bladder", "urethra"]),
    internal: new Set(["kidney-cross-section", "nephron-inset"])
  },
  skin: {
    external: new Set(["skin-surface"]),
    internal: new Set(["skin-cross-section"])
  }
};

const structureViewLabels: Record<OrganKey, { external: string; internal: string }> = {
  heart: { external: "External", internal: "Internal" },
  lungs: { external: "Lobes", internal: "Airways & vessels" },
  kidney: { external: "Gross anatomy", internal: "Nephron" },
  skin: { external: "Surface", internal: "Cross-section" }
};

const structureViewNotes: Record<OrganKey, { external: string; internal: string; all: string }> = {
  heart: {
    external: "Outer heart walls, great vessels, proximal vena cava and pulmonary vein segments.",
    internal: "Chamber surfaces, individual valve leaflets/cusps and papillary muscles. Septa and chordae are not separate meshes.",
    all: "All 31 selectable anatomical mesh groups. Select a part to highlight it in 3D."
  },
  lungs: {
    external: "The five anatomical lobes of the right and left lungs.",
    internal: "Trachea, main bronchi, pulmonary arteries and veins, plus a microscopic alveolar inset. The inset is not to scale.",
    all: "All 15 mesh groups. The alveolar inset is illustrative and not to scale."
  },
  kidney: {
    external: "Right and left kidneys, renal arteries, ureters, urinary bladder and urethra.",
    internal: "Kidney cross-section and nephron insets. Both are integrated educational meshes and are not to scale.",
    all: "All 10 mesh groups, including gross urinary anatomy and internal teaching insets."
  },
  skin: {
    external: "Body skin surface mesh from BodyParts3D 4.0.",
    internal: "Cutaway view illustrating epidermis, dermis, hypodermis and skin appendages. These layers are not separate selectable meshes.",
    all: "Both skin surface and cross-section models. The cross-section is an integrated educational mesh."
  }
};

export default function PhysiologyLab() {
  const [selectedOrgan, setSelectedOrgan] = useState<OrganKey>("heart");
  const [selected, setSelected] = useState("left-ventricle");
  const [playing, setPlaying] = useState(true);
  const [query, setQuery] = useState("");
  const [heartRate, setHeartRate] = useState(72);
  const [strokeVolume, setStrokeVolume] = useState(70);
  const [respiratoryRate, setRespiratoryRate] = useState(12);
  const [tidalVolume, setTidalVolume] = useState(500);
  const [gfr, setGfr] = useState(125);
  const [renalPlasmaFlow, setRenalPlasmaFlow] = useState(600);
  const [urineOutput, setUrineOutput] = useState(1);
  const [ambientTemperature, setAmbientTemperature] = useState(30);
  const [phase, setPhase] = useState<PhaseName>("Diastole");
  const [phaseProgress, setPhaseProgress] = useState(0);
  const [respiratoryPhase, setRespiratoryPhase] = useState<RespiratoryPhase>("Inspiration");
  const [respiratoryProgress, setRespiratoryProgress] = useState(0);
  const [autoRotate, setAutoRotate] = useState(false);
  const [isolateSelected, setIsolateSelected] = useState(false);
  const [resetViewKey, setResetViewKey] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [structureView, setStructureView] = useState<StructureView>("all");
  const [studyTab, setStudyTab] = useState<StudyTab>("anatomy");
  const [modelTestKey, setModelTestKey] = useState(0);
  const [modelTestResult, setModelTestResult] = useState<ModelTestResult | null>(null);

  const organ = organs[selectedOrgan];
  const handleModelTestResult = useCallback((result: ModelTestResult) => setModelTestResult(result), []);
  const handleHeartPhase = useCallback((progress: number, name: PhaseName) => {
    setPhaseProgress(progress);
    setPhase(name);
  }, []);
  const handleRespiratoryPhase = useCallback((progress: number, name: RespiratoryPhase) => {
    setRespiratoryProgress(progress);
    setRespiratoryPhase(name);
  }, []);

  useEffect(() => {
    if (!expanded) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") setExpanded(false); };
    window.addEventListener("keydown", closeOnEscape);
    return () => { document.body.style.overflow = previousOverflow; window.removeEventListener("keydown", closeOnEscape); };
  }, [expanded]);

  useEffect(() => {
    setSelected(organs[selectedOrgan].structures[0].id);
    setQuery("");
    setStructureView("all");
    setStudyTab("anatomy");
    setIsolateSelected(false);
    setModelTestKey(0);
    setModelTestResult(null);
    setPlaying(true);
    setResetViewKey((value) => value + 1);
  }, [selectedOrgan]);

  const visibleIds = useMemo(() => {
    const all = organ.structures.map((structure) => structure.id);
    if (structureView === "all") return all;
    const allowed = structureViews[selectedOrgan][structureView];
    return all.filter((id) => allowed.has(id));
  }, [organ, selectedOrgan, structureView]);

  const structures = useMemo(
    () => organ.structures.filter((structure) => visibleIds.includes(structure.id) && structure.name.toLowerCase().includes(query.toLowerCase())),
    [organ, query, visibleIds]
  );

  useEffect(() => {
    if (structures.length > 0 && !structures.some((structure) => structure.id === selected)) {
      setSelected(structures[0].id);
    }
  }, [structures, selected]);

  const detail = structures.find((structure) => structure.id === selected) ?? structures[0] ?? organ.structures[0];
  const cardiacOutput = (heartRate * strokeVolume / 1000).toFixed(2);
  const minuteVentilation = (respiratoryRate * tidalVolume / 1000).toFixed(2);
  const alveolarVentilation = (respiratoryRate * Math.max(0, tidalVolume - 150) / 1000).toFixed(2);
  const dailyFiltrate = (gfr * 1.44).toFixed(1);
  const dailyUrine = (urineOutput * 1.44).toFixed(2);
  const filtrationFraction = (gfr / renalPlasmaFlow * 100).toFixed(1);
  const reabsorbedVolume = Math.max(0, Number(dailyFiltrate) - Number(dailyUrine)).toFixed(1);
  const reabsorptionPercent = dailyFiltrate === "0.0" ? "0.0" : ((Number(reabsorbedVolume) / Number(dailyFiltrate)) * 100).toFixed(1);
  const sweatRate = Math.round(Math.max(0, (ambientTemperature - 28) * 55));
  const skinVasodilation = Math.min(100, Math.max(0, Math.round((ambientTemperature - 24) * 6)));
  const skinResponse = ambientTemperature < 25 ? "Cutaneous vasoconstriction" : ambientTemperature < 30 ? "Baseline heat exchange" : "Vasodilation + sweating";
  const valveStatus = phase === "Ventricular systole"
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

  const studyFunctionLabel = selectedOrgan === "heart" ? "Heart Function" : selectedOrgan === "lungs" ? "Respiratory Function" : selectedOrgan === "kidney" ? "Renal Function" : "Thermoregulation";
  const testTitle = `Check all ${organ.structures.length} anatomical mesh groups`;

  return <main className="app-shell">
    <header className="topbar">
      <a className="brand" href="#"><span className="brand-mark"><Atom size={21}/></span><span>ANATOMICA<span className="brand-sub"> / HUMAN PHYSIOLOGY LAB</span></span></a>
      <div className="top-meta"><span className="live-dot"/> ANATOMICAL SIMULATION ENVIRONMENT <span className="version">BETA 03</span></div>
      <button className="help-button" title="About this lab" aria-label="About this lab"><CircleHelp size={18}/></button>
    </header>

    <section className="welcome-row">
      <div><div className="eyebrow"><Sparkles size={13}/> BAMS PHYSIOLOGY • INTERACTIVE LAB</div><h1>Understand the {organ.label.toLowerCase()}<span>.</span></h1><p>Explore anatomical meshes, select structures and study how each organ works.</p></div>
      <div className="welcome-stat"><Activity size={18}/><div><b>04</b><small>ORGAN MODULES</small></div><i/></div>
    </section>

    <nav className="organ-tabs" aria-label="Organ modules">
      {(Object.keys(organs) as OrganKey[]).map((key) => {
        const item = organs[key];
        const Icon = item.icon;
        const active = selectedOrgan === key;
        return <button key={key} onClick={() => setSelectedOrgan(key)} aria-current={active ? "page" : undefined} className={active ? "organ-tab active" : "organ-tab"}>
          <Icon size={17}/><span>{item.label}</span><small>ANATOMY + SIMULATION</small>
        </button>;
      })}
    </nav>

    <section className="workspace">
      <div className="viewer-column">
        <div className="panel-heading"><div><span className="eyebrow">{organ.modelCredit}</span><h2>{organ.title}</h2></div><span className="anatomy-tag"><span className="live-dot"/> REAL ANATOMICAL MESH</span></div>
        <div className={expanded ? "viewer-frame expanded" : "viewer-frame"}>
          <div className="viewer-topline"><span>FIG. 01 / {organ.label.toUpperCase()}</span><span>DRAG TO ROTATE · PINCH TO ZOOM</span><button className="fullscreen-toggle" onClick={() => setExpanded((value) => !value)} aria-label={expanded ? "Exit full screen viewer" : "Open full screen viewer"} title={expanded ? "Exit full screen" : "Full screen"}>{expanded ? <><Minimize2 size={16}/><span>Exit</span></> : <><Maximize2 size={16}/><span>Full screen</span></>}</button></div>
          <OrganViewer organ={selectedOrgan} selected={selected} onSelect={setSelected} playing={playing} heartRate={heartRate} respiratoryRate={respiratoryRate} onRespiratoryPhase={handleRespiratoryPhase} autoRotate={autoRotate} isolateSelected={isolateSelected} visibleStructureIds={visibleIds} resetViewKey={resetViewKey} onPhaseChange={handleHeartPhase} modelTestKey={modelTestKey} onModelTestResult={handleModelTestResult}/>
          <div className="viewer-tools" aria-label="3D viewer tools">
            <button className={autoRotate ? "viewer-tool active" : "viewer-tool"} onClick={() => setAutoRotate((value) => !value)} aria-pressed={autoRotate} title="Toggle automatic rotation"><Rotate3D size={15}/><span>Auto rotate</span></button>
            <button className={isolateSelected ? "viewer-tool active" : "viewer-tool"} onClick={() => setIsolateSelected((value) => !value)} aria-pressed={isolateSelected} title="Show only the selected anatomical structure"><ScanEye size={15}/><span>{isolateSelected ? "Show all" : "Isolate part"}</span></button>
            <button className="viewer-tool" onClick={() => { setModelTestResult(null); setModelTestKey((value) => value + 1); }} title={testTitle}><Activity size={15}/><span>Test model</span></button>
            <button className="viewer-tool" onClick={() => { setResetViewKey((value) => value + 1); setAutoRotate(false); }} title="Reset camera position"><RotateCcw size={15}/><span>Reset view</span></button>
          </div>
          <div className="viewer-controls">
            {(selectedOrgan === "heart" || selectedOrgan === "lungs") && <button onClick={() => setPlaying((value) => !value)}><span className={playing ? "control-pulse" : ""}>{playing ? <Activity size={15}/> : <Play size={15}/>}</span>{playing ? (selectedOrgan === "heart" ? "Pause cycle" : "Pause breathing") : (selectedOrgan === "heart" ? "Play cycle" : "Play breathing")}</button>}
            <button onClick={() => { setSelected(organ.structures[0].id); setIsolateSelected(false); }}><Focus size={15}/>Reset selection</button>
          </div>
        </div>
        <div className="viewer-caption"><span><i className="legend-dot"/> Selected anatomical structure</span>{selectedOrgan === "heart" && <span className="blood-flow-legend"><i className="blood-flow-venous"/> Deoxygenated blood <i className="blood-flow-arterial"/> Oxygenated blood</span>}<span>{organ.modelCredit}</span>{modelTestResult && <span className={modelTestResult.missing.length === 0 ? "model-test-status pass" : "model-test-status fail"}>{modelTestResult.missing.length === 0 ? `MODEL TEST PASS · ${modelTestResult.loaded}/${modelTestResult.total} GROUPS · ${modelTestResult.meshCount} MESHES` : `MODEL TEST REVIEW · ${modelTestResult.loaded}/${modelTestResult.total} · MISSING ${modelTestResult.missing.join(", ")}`}</span>}</div>
      </div>

      <aside className="info-column">
        <div className="info-card overview-card"><div className="card-kicker"><BookOpen size={14}/> ORGAN OVERVIEW</div><h3>{organ.label}</h3><p>{organ.overview}</p><div className="fact-grid"><div><small>PRIMARY ROLE</small><b>{organ.role}</b></div><div><small>LOCATION</small><b>{organ.location}</b></div></div></div>
        <div className="info-card structure-card"><div className="structure-head"><div><div className="card-kicker"><Waves size={14}/> EXPLORE STRUCTURES</div><h3>Anatomical parts</h3></div><span className="count-pill">{organ.structures.length} MESH GROUPS</span></div>
          <div className="search-box"><Search size={15}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find a structure…" aria-label="Find an anatomical structure"/></div>
          <div className="structure-view-tabs" role="tablist" aria-label={`Choose ${organ.label.toLowerCase()} anatomy`}>
            <button role="tab" aria-selected={structureView === "external"} className={structureView === "external" ? "active" : ""} onClick={() => { setStructureView("external"); setSelected(organ.structures.find((structure) => structureViews[selectedOrgan].external.has(structure.id))?.id ?? organ.structures[0].id); setIsolateSelected(false); }}>{structureViewLabels[selectedOrgan].external} <small>{organ.structures.filter((structure) => structureViews[selectedOrgan].external.has(structure.id)).length}</small></button>
            <button role="tab" aria-selected={structureView === "internal"} className={structureView === "internal" ? "active" : ""} onClick={() => { setStructureView("internal"); setSelected(organ.structures.find((structure) => structureViews[selectedOrgan].internal.has(structure.id))?.id ?? organ.structures[0].id); setIsolateSelected(false); }}>{structureViewLabels[selectedOrgan].internal} <small>{organ.structures.filter((structure) => structureViews[selectedOrgan].internal.has(structure.id)).length}</small></button>
            <button role="tab" aria-selected={structureView === "all"} className={structureView === "all" ? "active" : ""} onClick={() => { setStructureView("all"); setSelected(organ.structures[0].id); setIsolateSelected(false); }}>All parts <small>{organ.structures.length}</small></button>
          </div>
          <p className="structure-view-note">{structureViewNotes[selectedOrgan][structureView]}</p>
          <div className="structure-list">{structures.map((structure, index) => <button key={structure.id} onClick={() => setSelected(structure.id)} className={selected === structure.id ? "structure-item selected" : "structure-item"}><span className="structure-index">{String(index + 1).padStart(2, "0")}</span><span>{structure.name}</span><ChevronRight size={15}/></button>)}{structures.length === 0 && <p className="empty-search">No matching structures.</p>}</div>
          <div className="detail-box"><span className="detail-label">SELECTED STRUCTURE</span><h4>{detail.name}</h4><p>{detail.description}</p><div className="function-label">PHYSIOLOGICAL FUNCTION</div><p>{detail.function}</p><div className="function-label">MODEL SCOPE NOTE</div><p>{detail.note}</p></div>
        </div>
      </aside>
    </section>

    <nav className="study-tabs" aria-label={`${organ.label} learning sections`}>
      <button className={studyTab === "anatomy" ? "active" : ""} onClick={() => setStudyTab("anatomy")}>3D Anatomy</button>
      <button className={studyTab === "function" ? "active" : ""} onClick={() => setStudyTab("function")}>{studyFunctionLabel}</button>
      {selectedOrgan === "heart" && <button className={studyTab === "ecg" ? "active" : ""} onClick={() => setStudyTab("ecg")}>ECG</button>}
    </nav>

    {studyTab === "function" && selectedOrgan === "heart" && <section className="simulation-panel">
      <div className="simulation-heading"><div><span className="eyebrow"><HeartPulse size={13}/> HEART FUNCTION</span><h3>Watch the three-phase cardiac cycle</h3><p>Adjust the heart rate and stroke volume to explore the basic pumping cycle.</p></div><span className={playing ? "simulation-state running" : "simulation-state"}><span className="live-dot"/>{playing ? "BEATING" : "PAUSED"}</span></div>
      <div className="simulation-grid">
        <div className="control-group"><label htmlFor="heart-rate">Heart rate <b>{heartRate} bpm</b></label><input id="heart-rate" type="range" min="40" max="180" step="1" value={heartRate} onChange={(event) => setHeartRate(Number(event.target.value))}/><div className="range-ends"><span>40</span><span>180 bpm</span></div></div>
        <div className="control-group"><label htmlFor="stroke-volume">Stroke volume <b>{strokeVolume} mL</b></label><input id="stroke-volume" type="range" min="30" max="120" step="1" value={strokeVolume} onChange={(event) => setStrokeVolume(Number(event.target.value))}/><div className="range-ends"><span>30</span><span>120 mL</span></div></div>
        <div className="output-card"><span className="card-kicker"><Gauge size={13}/> CARDIAC OUTPUT</span><strong>{cardiacOutput}<small> L/min</small></strong><span className="output-formula">HR × SV ÷ 1000</span></div>
      </div>
      <div className="phase-row"><div><span className="detail-label">CURRENT PHASE</span><b>{playing ? phase : "Paused"}</b></div><div className="phase-track"><span style={{width: phaseProgress + "%"}}/></div><span className="phase-percent">{phaseProgress}%</span></div>
      <div className="flow-sequence"><span className="detail-label">BLOOD FLOW · {valveStatus.flow.toUpperCase()}</span><p>Body → Right atrium → Right ventricle → Lungs → Left atrium → Left ventricle → Body</p></div>
      <div className="valve-grid"><div><span className="detail-label">TRICUSPID + MITRAL (AV)</span><b>{valveStatus.av}</b></div><div><span className="detail-label">PULMONARY + AORTIC</span><b>{valveStatus.semilunar}</b></div></div>
      <p className="simulation-disclaimer">Teaching cycle timing is simplified: ventricular systole ≈37.5%, diastole ≈50% and atrial systole ≈12.5% of one cycle. Actual phase durations vary with heart rate and physiology.</p>
      <p className="simulation-disclaimer">Valve states are phase-based teaching explanations; individual valve leaflets are static meshes, not mechanically animated.</p>
      <p className="simulation-disclaimer">Simplified educational model. Cardiac output is calculated from selected inputs; it is not measured. Blood-fluid dynamics are not simulated.</p>
    </section>}

    {studyTab === "function" && selectedOrgan === "lungs" && <section className="simulation-panel">
      <div className="simulation-heading"><div><span className="eyebrow"><Waves size={13}/> RESPIRATORY FUNCTION</span><h3>Explore the breathing cycle</h3><p>Adjust respiratory rate and tidal volume to see how ventilation changes.</p></div><span className={playing ? "simulation-state running" : "simulation-state"}><span className="live-dot"/>{playing ? "BREATHING" : "PAUSED"}</span></div>
      <div className="simulation-grid">
        <div className="control-group"><label htmlFor="respiratory-rate">Respiratory rate <b>{respiratoryRate} breaths/min</b></label><input id="respiratory-rate" type="range" min="6" max="40" step="1" value={respiratoryRate} onChange={(event) => setRespiratoryRate(Number(event.target.value))}/><div className="range-ends"><span>6</span><span>40 breaths/min</span></div></div>
        <div className="control-group"><label htmlFor="tidal-volume">Tidal volume <b>{tidalVolume} mL</b></label><input id="tidal-volume" type="range" min="250" max="1000" step="10" value={tidalVolume} onChange={(event) => setTidalVolume(Number(event.target.value))}/><div className="range-ends"><span>250</span><span>1000 mL</span></div></div>
        <div className="output-card"><span className="card-kicker"><Gauge size={13}/> MINUTE VENTILATION</span><strong>{minuteVentilation}<small> L/min</small></strong><span className="output-formula">RR × tidal volume</span></div>
      </div>
      <div className="phase-row"><div><span className="detail-label">CURRENT PHASE</span><b>{playing ? respiratoryPhase : "Paused"}</b></div><div className="phase-track"><span style={{width: respiratoryProgress + "%"}}/></div><span className="phase-percent">{respiratoryProgress}%</span></div>
      <div className="valve-grid"><div><span className="detail-label">ALVEOLAR VENTILATION</span><b>{alveolarVentilation} L/min</b></div><div><span className="detail-label">ASSUMED ANATOMICAL DEAD SPACE</span><b>150 mL / breath</b></div></div>
      <div className="flow-sequence"><span className="detail-label">AIRFLOW PATHWAY</span><p>Atmosphere → Trachea → Main bronchi → Bronchioles → Alveoli → Pulmonary capillaries</p></div>
      <p className="simulation-disclaimer">Teaching calculation: minute ventilation = respiratory rate × tidal volume. Alveolar ventilation uses an assumed adult anatomical dead space of 150 mL per breath. Real values vary with body size, activity and disease.</p>
      <p className="simulation-disclaimer">The lung mesh expands subtly during inspiration. This is an illustrative animation, not a pressure-driven or computational fluid-dynamics simulation.</p>
    </section>}

    {studyTab === "function" && selectedOrgan === "kidney" && <section className="simulation-panel">
      <div className="simulation-heading"><div><span className="eyebrow"><Gauge size={13}/> RENAL FUNCTION</span><h3>Explore glomerular filtration</h3><p>Adjust teaching values to see the relationship between GFR, plasma flow and urine output.</p></div><span className="simulation-state running"><span className="live-dot"/>TEACHING MODEL</span></div>
      <div className="simulation-grid">
        <div className="control-group"><label htmlFor="gfr">Glomerular filtration rate <b>{gfr} mL/min</b></label><input id="gfr" type="range" min="60" max="150" step="1" value={gfr} onChange={(event) => setGfr(Number(event.target.value))}/><div className="range-ends"><span>60</span><span>150 mL/min</span></div></div>
        <div className="control-group"><label htmlFor="renal-plasma-flow">Renal plasma flow <b>{renalPlasmaFlow} mL/min</b></label><input id="renal-plasma-flow" type="range" min="300" max="900" step="10" value={renalPlasmaFlow} onChange={(event) => setRenalPlasmaFlow(Number(event.target.value))}/><div className="range-ends"><span>300</span><span>900 mL/min</span></div></div>
        <div className="output-card"><span className="card-kicker"><Gauge size={13}/> FILTRATION FRACTION</span><strong>{filtrationFraction}<small> %</small></strong><span className="output-formula">GFR ÷ renal plasma flow</span></div>
      </div>
      <div className="control-group"><label htmlFor="urine-output">Urine flow <b>{urineOutput.toFixed(1)} mL/min</b></label><input id="urine-output" type="range" min="0.3" max="2.5" step="0.1" value={urineOutput} onChange={(event) => setUrineOutput(Number(event.target.value))}/><div className="range-ends"><span>0.3</span><span>2.5 mL/min</span></div></div>
      <div className="valve-grid"><div><span className="detail-label">FILTERED VOLUME</span><b>{dailyFiltrate} L/day</b></div><div><span className="detail-label">URINE OUTPUT</span><b>{dailyUrine} L/day</b></div></div>
      <div className="flow-sequence"><span className="detail-label">NEPHRON PATHWAY</span><p>Glomerulus → Proximal tubule → Loop of Henle → Distal tubule → Collecting duct → Renal pelvis</p></div>
      <p className="simulation-disclaimer">Daily filtrate is calculated as GFR × 1440 minutes/day. Reabsorption is estimated as filtered volume minus the selected urine flow. The model does not simulate individual solute transport, hormonal feedback or nephron heterogeneity.</p>
      <p className="simulation-disclaimer">Normal adult GFR is commonly around 90–120 mL/min/1.73 m²; reference interpretation depends on age, body surface area and clinical context. These sliders are educational inputs, not patient measurements.</p>
    </section>}

    {studyTab === "function" && selectedOrgan === "skin" && <section className="simulation-panel">
      <div className="simulation-heading"><div><span className="eyebrow"><Thermometer size={13}/> INTEGUMENTARY FUNCTION</span><h3>Explore thermoregulation</h3><p>Change environmental temperature to see the skin's illustrative heat-loss response.</p></div><span className="simulation-state running"><span className="live-dot"/>TEACHING MODEL</span></div>
      <div className="control-group"><label htmlFor="ambient-temperature">Ambient temperature <b>{ambientTemperature} °C</b></label><input id="ambient-temperature" type="range" min="10" max="45" step="1" value={ambientTemperature} onChange={(event) => setAmbientTemperature(Number(event.target.value))}/><div className="range-ends"><span>10 °C</span><span>45 °C</span></div></div>
      <div className="simulation-grid">
        <div className="output-card"><span className="card-kicker"><Droplets size={13}/> SWEAT RATE INDEX</span><strong>{sweatRate}<small> mL/h</small></strong><span className="output-formula">Illustrative estimate</span></div>
        <div className="output-card"><span className="card-kicker"><Activity size={13}/> CUTANEOUS VASODILATION</span><strong>{skinVasodilation}<small> %</small></strong><span className="output-formula">Relative response index</span></div>
      </div>
      <div className="flow-sequence"><span className="detail-label">THERMOREGULATORY RESPONSE</span><p>{skinResponse}</p></div>
      <div className="valve-grid"><div><span className="detail-label">COOLER CONDITIONS</span><b>Vasoconstriction · conserve heat</b></div><div><span className="detail-label">WARMER CONDITIONS</span><b>Vasodilation + sweating · lose heat</b></div></div>
      <p className="simulation-disclaimer">This response curve is illustrative, not a validated prediction of an individual's sweat production or skin blood flow. Actual responses depend on humidity, activity, acclimatization, hydration and health.</p>
      <p className="simulation-disclaimer">The cross-section is one integrated mesh. Epidermis, dermis, hypodermis and appendages are described in the anatomy panel but are not independently selectable.</p>
    </section>}

    {studyTab === "ecg" && selectedOrgan === "heart" && <section className="ecg-panel">
      <div className="ecg-heading"><div><span className="eyebrow"><Activity size={13}/> ELECTRICAL ACTIVITY</span><h3>ECG · P–QRS–T</h3><p>Illustrative waveform paced by the selected heart rate. Not a patient ECG or diagnostic tracing.</p></div><div className="ecg-rate"><strong>{heartRate}</strong><span>BPM</span></div></div>
      <div className="ecg-chart" role="img" aria-label="Illustrative ECG waveform showing P wave, QRS complex and T wave"><div className="ecg-grid"/><svg viewBox="0 0 600 120" preserveAspectRatio="none" aria-hidden="true"><path className="ecg-trace" d={ecgPath}/><path className="ecg-trace-active" d={ecgPath} pathLength="1000" strokeDasharray={phaseProgress * 10 + " 1000"}/><line className="ecg-cursor" x1={phaseProgress * 6} x2={phaseProgress * 6} y1="8" y2="108"/></svg><div className="ecg-labels"><span style={{left:"29%"}}>P</span><span style={{left:"40.5%"}}>QRS</span><span style={{left:"63%"}}>T</span></div></div>
      <div className="ecg-legend"><span><i className="ecg-dot"/> P · Atrial depolarisation</span><span>QRS · Ventricular depolarisation</span><span>T · Ventricular repolarisation</span></div>
      <div className="conduction-strip"><span className="detail-label">CARDIAC CONDUCTION PATHWAY</span><p><b>SA node</b><i>→</i><b>AV node</b><i>→</i><b>Bundle of His</b><i>→</i><b>Right + left bundle branches</b><i>→</i><b>Purkinje fibres</b></p><small>Electrical pathway is an educational sequence; these structures are not currently modelled as 3D anatomy.</small></div>
      <p className="simulation-disclaimer">Educational waveform only. Do not use for diagnosis.</p>
    </section>}

    <footer><span>ANATOMICA <b>•</b> LEARN THE BODY BY EXPLORING IT</span><span>See model attribution and licence notes in the credits · Educational use only</span></footer>
  </main>;
}
