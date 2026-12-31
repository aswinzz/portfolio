"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import TechPanel from "./tech-panel";
import AthletePanel from "./athlete-panel";
import ParticleField from "./particle-field";

const MIN = 24;
const MAX = 76;
const clamp = (value: number) => Math.max(MIN, Math.min(MAX, value));

type Side = "tech" | "athlete";

export default function SplitPortfolio() {
  const [split, setSplit] = useState(50);
  const [side, setSide] = useState<Side>("athlete");
  const [isMobile, setIsMobile] = useState(false);
  const rootRef = useRef<HTMLElement>(null);
  const techRef = useRef<HTMLDivElement>(null);
  const athleteRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const query = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobile(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  const moveTo = (clientX: number) => {
    const rect = rootRef.current?.getBoundingClientRect();
    if (rect) setSplit(clamp(((clientX - rect.left) / rect.width) * 100));
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    const next = {
      ArrowLeft: split - 4,
      ArrowRight: split + 4,
      Home: MIN,
      End: MAX,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setSplit(clamp(next));
  };

  const share = isMobile ? (side === "tech" ? 1 : 0) : split / 100;

  return (
    <main
      ref={rootRef}
      className="split"
      data-side={side}
      style={{ "--split": `${split}%` } as CSSProperties}
    >
      <h1 className="sr-only">Aswin VB, software engineer and hybrid athlete</h1>
      <ParticleField techRef={techRef} athleteRef={athleteRef} share={share} />

      <div className="side-switch" role="group" aria-label="Choose a side">
        <button type="button" aria-pressed={side === "tech"} onClick={() => setSide("tech")}>
          Builder
        </button>
        <button type="button" aria-pressed={side === "athlete"} onClick={() => setSide("athlete")}>
          Athlete
        </button>
      </div>

      <div ref={techRef} className="panel panel-tech" id="tech-side">
        <TechPanel />
      </div>

      <div
        className="divider"
        role="separator"
        tabIndex={0}
        aria-orientation="vertical"
        aria-label="Resize the builder and athlete sides"
        aria-controls="tech-side"
        aria-valuemin={MIN}
        aria-valuemax={MAX}
        aria-valuenow={Math.round(split)}
        onKeyDown={onKeyDown}
        onDoubleClick={() => setSplit(50)}
        onPointerDown={(event) => {
          event.preventDefault();
          event.currentTarget.focus({ preventScroll: true });
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => {
          if (event.currentTarget.hasPointerCapture(event.pointerId)) moveTo(event.clientX);
        }}
      >
        <span className="divider-grip">
          <svg width="18" height="12" viewBox="0 0 18 12" fill="none" aria-hidden="true">
            <path d="M6 1 1 6l5 5M12 1l5 5-5 5" stroke="currentColor" strokeWidth="2" />
          </svg>
        </span>
      </div>

      <div ref={athleteRef} className="panel panel-athlete" id="athlete-side">
        <AthletePanel />
      </div>
    </main>
  );
}
