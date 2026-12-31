"use client";

import { useEffect, useRef, useState } from "react";
import { layoutWithLines, prepareWithSegments } from "@chenglou/pretext";
import { display } from "../lib/fonts";

const WEIGHT = 800;
const BASE_SIZE = 100;
// The canvas font shorthand only takes these keywords, not percentages.
const STOPS = [
  { stretch: 50, keyword: "ultra-condensed" },
  { stretch: 75, keyword: "condensed" },
  { stretch: 100, keyword: "normal" },
  { stretch: 125, keyword: "expanded" },
  { stretch: 150, keyword: "extra-expanded" },
];

type Fit = { fontSize: number; stretch: number };

/** Font stretch at which the word is `target` wide, given widths at each stop. */
function solveStretch(widths: number[], target: number) {
  if (target <= widths[0]) return STOPS[0].stretch;
  for (let i = 1; i < widths.length; i++) {
    if (target <= widths[i]) {
      const t = (target - widths[i - 1]) / (widths[i] - widths[i - 1] || 1);
      return STOPS[i - 1].stretch + t * (STOPS[i].stretch - STOPS[i - 1].stretch);
    }
  }
  return STOPS[STOPS.length - 1].stretch;
}

/** A word that always fills its column by changing letter width, not just size. */
export default function StretchWord({ text }: { text: string }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [widths, setWidths] = useState<number[] | null>(null);
  const [fit, setFit] = useState<Fit | null>(null);

  useEffect(() => {
    let cancelled = false;
    const family = display.style.fontFamily;
    document.fonts
      .load(`${WEIGHT} ${BASE_SIZE}px ${family}`, text)
      .then(() => {
        if (cancelled) return;
        setWidths(
          STOPS.map(({ keyword }) => {
            const prepared = prepareWithSegments(text, `${WEIGHT} ${keyword} ${BASE_SIZE}px ${family}`);
            return layoutWithLines(prepared, 1e5, BASE_SIZE).lines[0].width;
          })
        );
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [text]);

  useEffect(() => {
    const box = boxRef.current;
    if (!box || !widths) return;
    const update = () => {
      const width = box.clientWidth;
      if (!width) return;
      const ideal = Math.max(88, Math.min(176, window.innerWidth * 0.105));
      const stretch = solveStretch(widths, (width * BASE_SIZE) / ideal);
      // Past either end of the axis, size takes over from stretch.
      const min = (width * BASE_SIZE) / widths[0];
      const max = (width * BASE_SIZE) / widths[widths.length - 1];
      setFit({ stretch, fontSize: Math.max(max, Math.min(min, ideal)) });
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(box);
    return () => observer.disconnect();
  }, [widths]);

  return (
    <div ref={boxRef} className="stretch-word" aria-hidden="true">
      <span
        style={
          fit
            ? { fontSize: `${fit.fontSize}px`, fontStretch: `${fit.stretch}%` }
            : { visibility: "hidden" }
        }
      >
        {text}
      </span>
    </div>
  );
}
