"use client";

import { useEffect, useRef, type RefObject } from "react";
import { RACE_COURSE } from "../lib/race-course";

/**
 * One pool of particles shared by both sides. Each particle has a place in the
 * code network (left) and a place on the race course (right). The divider sets
 * how many belong to each, so dragging it moves them from one to the other.
 */

const VERTEX = `
attribute vec3 aNet;
attribute vec3 aCourse;
attribute vec4 aSeed;   // rank, random, network pulse phase, course progress
uniform vec2 uRes;
uniform float uDpr;
uniform float uTime;
uniform float uShare;   // share of particles that belong to the network
uniform float uIntro;
uniform vec3 uNetBox;   // centre x, centre y, scale, in px
uniform vec3 uCourseBox;
varying vec3 vColor;
varying float vAlpha;

vec3 project(vec3 p, float yaw, float pitch) {
  float c = cos(yaw), s = sin(yaw);
  p = vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z);
  c = cos(pitch); s = sin(pitch);
  p = vec3(p.x, c * p.y - s * p.z, s * p.y + c * p.z);
  float depth = 3.4 / (3.4 - p.z);
  return vec3(p.xy * depth, depth);
}

void main() {
  float toCourse = smoothstep(-0.07, 0.07, aSeed.x - mix(-0.08, 1.08, uShare));

  vec3 net = project(aNet, uTime * 0.12, 0.28);
  vec3 course = project(aCourse, 0.35 * sin(uTime * 0.16) - 0.25, 0.95);

  vec2 netPx = uNetBox.xy + vec2(net.x, -net.y) * uNetBox.z;
  vec2 coursePx = uCourseBox.xy + vec2(course.x, -course.y) * uCourseBox.z;
  vec2 px = mix(netPx, coursePx, toCourse);
  float flight = sin(toCourse * 3.14159);
  px.y += flight * (aSeed.y - 0.5) * 260.0;

  float arrive = smoothstep(aSeed.y * 0.5, aSeed.y * 0.5 + 0.5, uIntro);
  vec2 scatter = vec2(fract(aSeed.y * 91.7), fract(aSeed.x * 57.3 + aSeed.y)) * uRes;
  px = mix(scatter, px, arrive);

  // A pulse along each network link, and a runner's trail around the course.
  float netPulse = pow(fract(aSeed.z - uTime * 0.22), 10.0);
  float trail = pow(fract(aSeed.w - uTime * 0.045), 26.0);
  float pulse = mix(netPulse, trail, toCourse);
  float depth = mix(net.z, course.z, toCourse);

  vec3 green = vec3(0.30, 0.90, 0.56);
  vec3 orange = vec3(1.0, 0.42, 0.13);
  vColor = mix(mix(green, orange, toCourse), vec3(1.0), pulse * 0.75);
  vAlpha = (0.42 + 0.5 * clamp(depth - 0.65, 0.0, 1.0) + pulse) * mix(0.4, 1.0, arrive);

  gl_Position = vec4(px.x / uRes.x * 2.0 - 1.0, 1.0 - px.y / uRes.y * 2.0, 0.0, 1.0);
  gl_PointSize = (1.5 + depth * 0.9 + pulse * 2.4) * uDpr;
}`;

const FRAGMENT = `
precision mediump float;
varying vec3 vColor;
varying float vAlpha;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.2, d) * vAlpha;
  gl_FragColor = vec4(vColor * a, a);
}`;

const FLOATS = 10;

function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildParticles(count: number) {
  const rand = seeded(7);
  const spread = () => rand() + rand() + rand() - 1.5;

  const nodes = Array.from({ length: 24 }, () => {
    const y = rand() * 2 - 1;
    const angle = rand() * Math.PI * 2;
    const r = Math.sqrt(1 - y * y) * (0.55 + rand() * 0.45);
    return [Math.cos(angle) * r * 1.1, y * 0.85, Math.sin(angle) * r];
  });
  const links: [number[], number[]][] = [];
  nodes.forEach((a, i) => {
    nodes
      .map((b, j) => ({ j, d: Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) }))
      .filter(({ j }) => j !== i)
      .sort((p, q) => p.d - q.d)
      .slice(0, 3)
      .forEach(({ j }) => i < j && links.push([a, nodes[j]]));
  });

  const coursePoints = RACE_COURSE.length / 2;
  const data = new Float32Array(count * FLOATS);
  for (let i = 0; i < count; i++) {
    let net: number[];
    let phase = rand();
    if (rand() < 0.28) {
      const node = nodes[Math.floor(rand() * nodes.length)];
      net = node.map((v) => v + spread() * 0.032);
    } else {
      const [a, b] = links[Math.floor(rand() * links.length)];
      net = a.map((v, k) => v + (b[k] - v) * phase + spread() * 0.006);
    }

    const progress = rand();
    const at = progress * (coursePoints - 1);
    const k = Math.min(coursePoints - 2, Math.floor(at));
    const f = at - k;
    const x = RACE_COURSE[k * 2] * (1 - f) + RACE_COURSE[k * 2 + 2] * f;
    const z = RACE_COURSE[k * 2 + 1] * (1 - f) + RACE_COURSE[k * 2 + 3] * f;
    // Most particles draw the road; the rest hang below it as a curtain.
    const drop = rand() < 0.68 ? 0 : Math.pow(rand(), 2) * 0.26;
    const course = [x + spread() * 0.008, 0.1 - drop, -z + spread() * 0.008];

    data.set([...net, ...course, rand(), rand(), phase, progress], i * FLOATS);
  }
  return data;
}

function createProgram(gl: WebGLRenderingContext) {
  const program = gl.createProgram();
  if (!program) return null;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error("Particle field shader failed:", gl.getProgramInfoLog(program));
    return null;
  }
  return program;
}

type Props = {
  techRef: RefObject<HTMLElement>;
  athleteRef: RefObject<HTMLElement>;
  /** Share of the page given to the tech side, 0 to 1 */
  share: number;
};

export default function ParticleField({ techRef, athleteRef, share }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const shareRef = useRef(share);
  const wakeRef = useRef<() => void>(() => {});

  useEffect(() => {
    shareRef.current = share;
    wakeRef.current();
  }, [share]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const gl = canvas?.getContext("webgl", { alpha: true, antialias: false });
    if (!canvas || !gl) return;
    const program = createProgram(gl);
    if (!program) return;

    const count = window.innerWidth < 768 ? 4500 : 22000;
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, buildParticles(count), gl.STATIC_DRAW);
    gl.useProgram(program);
    [
      ["aNet", 3, 0],
      ["aCourse", 3, 3],
      ["aSeed", 4, 6],
    ].forEach(([name, size, offset]) => {
      const location = gl.getAttribLocation(program, name as string);
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location, size as number, gl.FLOAT, false, FLOATS * 4, (offset as number) * 4);
    });
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);

    const uniform = (name: string) => gl.getUniformLocation(program, name);
    const u = {
      res: uniform("uRes"),
      dpr: uniform("uDpr"),
      time: uniform("uTime"),
      share: uniform("uShare"),
      intro: uniform("uIntro"),
      net: uniform("uNetBox"),
      course: uniform("uCourseBox"),
    };

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let last = 0;
    let time = 0;
    let intro = motion.matches ? 1 : 0;
    let eased = shareRef.current;

    // Follows the empty stage inside each hero, so it scrolls with its side.
    const placeBox = (location: WebGLUniformLocation | null, panel: HTMLElement | null) => {
      const rect = panel?.querySelector("[data-stage]")?.getBoundingClientRect();
      if (!rect || !rect.width) return false;
      const scale = Math.min(rect.width * 0.42, rect.height * 0.5);
      gl.uniform3f(location, rect.left + rect.width / 2, rect.top + rect.height / 2, scale);
      return rect.bottom > -200;
    };

    const draw = (now: number) => {
      frame = 0;
      const dt = Math.min(0.25, last ? (now - last) / 1000 : 0);
      last = now;
      if (motion.matches) {
        intro = 1;
        eased = shareRef.current;
      } else {
        time += dt;
        intro = Math.min(1, intro + dt / 1.9);
        eased += (shareRef.current - eased) * Math.min(1, dt * 7);
      }

      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        gl.viewport(0, 0, canvas.width, canvas.height);
      }
      const netVisible = placeBox(u.net, techRef.current);
      const courseVisible = placeBox(u.course, athleteRef.current);
      gl.uniform2f(u.res, width, height);
      gl.uniform1f(u.dpr, dpr);
      gl.uniform1f(u.time, motion.matches ? 6 : time);
      gl.uniform1f(u.share, eased);
      gl.uniform1f(u.intro, intro);
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (netVisible || courseVisible) {
        gl.drawArrays(gl.POINTS, 0, count);
        if (!motion.matches) wake();
      }
    };
    const wake = () => {
      if (!frame && !document.hidden) frame = requestAnimationFrame(draw);
    };
    wakeRef.current = wake;

    // Capture phase, because each side scrolls on its own.
    window.addEventListener("scroll", wake, { capture: true, passive: true });
    window.addEventListener("resize", wake);
    document.addEventListener("visibilitychange", wake);
    motion.addEventListener("change", wake);
    wake();

    return () => {
      cancelAnimationFrame(frame);
      wakeRef.current = () => {};
      window.removeEventListener("scroll", wake, { capture: true });
      window.removeEventListener("resize", wake);
      document.removeEventListener("visibilitychange", wake);
      motion.removeEventListener("change", wake);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    };
  }, [techRef, athleteRef]);

  return <canvas ref={canvasRef} className="particle-field" aria-hidden="true" />;
}
