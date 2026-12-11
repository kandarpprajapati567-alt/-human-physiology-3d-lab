"use client";

import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { Activity, Atom, BookOpen, ChevronRight, CircleHelp, HeartPulse, Layers3, Play, RotateCcw, Search, Sparkles } from "lucide-react";
import { organs, type OrganKey } from "@/lib/organs";

const OrganViewer = dynamic(() => import("@/components/organ-viewer"), { ssr: false, loading: () => <div className="viewer-loading"><div className="loader" />Preparing 3D anatomy…</div> });

export default function PhysiologyLab() {
  const [active, setActive] = useState<OrganKey>("heart");
  const [selected, setSelected] = useState<string>("Left ventricle");
  const [playing, setPlaying] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [query, setQuery] = useState("");
  const organ = organs[active];
  const structures = useMemo(() => organ.structures.filter(s => s.name.toLowerCase().includes(query.toLowerCase())), [organ, query]);
  const detail = organ.structures.find(s => s.name === selected) ?? organ.structures[0];

  function chooseOrgan(key: OrganKey) { setActive(key); setSelected(organs[key].structures[0].name); setQuery(""); }

  return <main className="app-shell">
    <header className="topbar">
      <a className="brand" href="#"><span className="brand-mark"><Atom size={21}/></span><span>ANATOMICA<span className="brand-sub"> / HUMAN PHYSIOLOGY LAB</span></span></a>
      <div className="top-meta"><span className="live-dot"/> INTERACTIVE LEARNING ENVIRONMENT <span className="version">BETA 01</span></div>
      <button className="help-button" title="About this lab"><CircleHelp size={18}/></button>
    </header>

    <section className="welcome-row">
      <div><div className="eyebrow"><Sparkles size={13}/> VISUAL LEARNING • BAMS EDITION</div><h1>Explore the human body<span>.</span></h1><p>Go beyond diagrams. Explore anatomy in 3D and see physiology in motion.</p></div>
      <div className="welcome-stat"><Activity size={18}/><div><b>4</b><small>ORGAN SYSTEMS</small></div><i/></div>
    </section>

    <nav className="organ-tabs" aria-label="Choose an organ">
      {(Object.keys(organs) as OrganKey[]).map(key => { const item = organs[key]; const Icon = item.icon; return <button key={key} onClick={() => chooseOrgan(key)} className={active === key ? "organ-tab active" : "organ-tab"}><Icon size={17}/><span>{item.label}</span><small>{item.subtitle}</small></button>; })}
    </nav>

    <section className="workspace">
      <div className="viewer-column">
        <div className="panel-heading"><div><span className="eyebrow">3D ANATOMY VIEWER</span><h2>{organ.title}</h2></div><span className="anatomy-tag"><span className="live-dot"/> LIVE MODEL</span></div>
        <div className="viewer-frame">
          <div className="viewer-topline"><span>FIG. 0{(Object.keys(organs) as OrganKey[]).indexOf(active)+1} / {organ.label.toUpperCase()}</span><span>DRAG TO ROTATE · SCROLL TO ZOOM</span></div>
          <OrganViewer organ={active} selected={selected} onSelect={setSelected} playing={playing}/>
          <div className="viewer-controls">
            <button onClick={() => setPlaying(v => !v)}><span className={playing ? "control-pulse" : ""}>{playing ? <Activity size={15}/> : <Play size={15}/>}</span>{playing ? "Pause motion" : "Play motion"}</button>
            <button onClick={() => setShowLabels(v => !v)}><Layers3 size={15}/>{showLabels ? "Hide labels" : "Show labels"}</button>
            <button onClick={() => setSelected(organ.structures[0].name)}><RotateCcw size={15}/>Reset view</button>
          </div>
          {!showLabels && <div className="labels-note">Structure labels hidden in the viewer</div>}
        </div>
        <div className="viewer-caption"><span><i className="legend-dot"/> Selected structure</span><span>Conceptual educational model · Not to scale</span></div>
      </div>

      <aside className="info-column">
        <div className="info-card overview-card"><div className="card-kicker"><BookOpen size={14}/> ORGAN OVERVIEW</div><h3>{organ.label}</h3><p>{organ.overview}</p><div className="fact-grid"><div><small>PRIMARY ROLE</small><b>{organ.role}</b></div><div><small>LOCATION</small><b>{organ.location}</b></div></div></div>
        <div className="info-card structure-card"><div className="structure-head"><div><div className="card-kicker"><Layers3 size={14}/> EXPLORE STRUCTURES</div><h3>Anatomical parts</h3></div><span className="count-pill">{organ.structures.length} PARTS</span></div>
          <div className="search-box"><Search size={15}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Find a structure…"/></div>
          <div className="structure-list">{structures.map((s,i) => <button key={s.name} onClick={() => setSelected(s.name)} className={selected === s.name ? "structure-item selected" : "structure-item"}><span className="structure-index">{String(i+1).padStart(2,"0")}</span><span>{s.name}</span><ChevronRight size={15}/></button>)}{structures.length===0 && <p className="empty-search">No matching structures.</p>}</div>
          <div className="detail-box"><span className="detail-label">SELECTED STRUCTURE</span><h4>{detail.name}</h4><p>{detail.description}</p><div className="function-label">FUNCTION</div><p>{detail.function}</p></div>
        </div>
      </aside>
    </section>
    <section className="process-strip"><div className="process-icon"><HeartPulse size={20}/></div><div><span className="eyebrow">PHYSIOLOGY IN ACTION</span><h3>{organ.processTitle}</h3><p>{organ.process}</p></div><div className="process-status"><span className="live-dot"/> {playing ? "ANIMATION RUNNING" : "ANIMATION PAUSED"}</div></section>
    <footer><span>ANATOMICA <b>•</b> LEARN THE BODY BY EXPLORING IT</span><span>Built for curious minds · Educational use only</span></footer>
  </main>;
}