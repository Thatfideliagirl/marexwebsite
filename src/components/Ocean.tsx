"use client";
import { useEffect, useRef } from "react";

// Real-time ocean, day (late sun) or night (moonlight), following <html data-theme>. Original shader: summed exponential-sine waves with drag,
// heightfield raymarch, sky reflection and a low gold sun. Pauses offscreen; static for reduced motion.
const FRAG = `
precision highp float;
uniform vec2 uRes; uniform float uTime; uniform vec2 uMouse; uniform float uNight;
#define ITER_MARCH 9
#define ITER_NORM 22

vec2 wave(vec2 p, vec2 d, float f, float t){
  float x = dot(d,p)*f + t;
  float w = exp(sin(x)-1.0);
  return vec2(w, -w*cos(x));
}
float height(vec2 p, int n){
  float t = uTime*1.1, ang = 0.0, f = 1.0, a = 1.0, h = 0.0, s = 0.0;
  for(int i=0;i<ITER_NORM;i++){
    if(i>=n) break;
    vec2 d = vec2(sin(ang), cos(ang));
    vec2 r = wave(p, d, f, t);
    p += d * r.y * a * 0.38;
    h += r.x*a; s += a;
    a *= 0.82; f *= 1.18; t *= 1.07; ang += 1234.4;
  }
  return h/s;
}
const float DEPTH = 1.1;
vec3 normalAt(vec2 p, float e){
  float h = height(p, ITER_NORM)*DEPTH;
  vec3 a = vec3(p.x, h, p.y);
  return normalize(cross(a - vec3(p.x-e, height(p-vec2(e,0.),ITER_NORM)*DEPTH, p.y),
                         a - vec3(p.x, height(p+vec2(0.,e),ITER_NORM)*DEPTH, p.y+e)));
}
vec3 sunDir = normalize(vec3(0.42, 0.09, -1.0));
vec3 moonDir = normalize(vec3(0.46, 0.15, -1.0));
float hash(vec3 p){ p = fract(p*0.3183099 + 0.1); p *= 17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
vec3 lightDir(){ return normalize(mix(sunDir, moonDir, uNight)); }
vec3 sky(vec3 d){
  float y = max(d.y, 0.0);
  vec3 topD = vec3(0.10,0.27,0.50), midD = vec3(0.36,0.55,0.74), horD = vec3(0.95,0.76,0.55);
  vec3 topN = vec3(0.004,0.010,0.026), midN = vec3(0.014,0.035,0.080), horN = vec3(0.05,0.085,0.16);
  vec3 top = mix(topD, topN, uNight), mid = mix(midD, midN, uNight), hor = mix(horD, horN, uNight);
  vec3 c = mix(hor, mid, smoothstep(0.0, 0.12, y));
  c = mix(c, top, smoothstep(0.08, 0.6, y));
  float s = max(dot(d, sunDir), 0.0);
  vec3 sun = vec3(1.0,0.70,0.40)*pow(s, 10.0)*0.30 + vec3(1.0,0.78,0.45)*pow(s, 80.0)*0.45 + vec3(1.0,0.92,0.75)*smoothstep(0.99955, 0.9999, s)*1.8;
  float m = max(dot(d, moonDir), 0.0);
  vec3 moon = vec3(0.55,0.65,0.85)*pow(m, 40.0)*0.25 + vec3(0.85,0.90,1.0)*smoothstep(0.99965, 0.99985, m)*1.4;
  vec3 dir = floor(d*420.0);
  float st = step(0.9982, hash(dir)) * smoothstep(0.04, 0.3, y) * (0.5 + 0.5*sin(uTime*2.0 + hash(dir+1.0)*30.0));
  return c + sun*(1.0-uNight) + (moon + vec3(st)*0.9)*uNight;
}
float hitPlane(vec3 o, vec3 d, float y){ return clamp((y - o.y)/d.y, -1.0, 9e4); }
float march(vec3 o, vec3 d, vec3 s, vec3 e){
  vec3 p = s; float tl = length(e - s);
  for(int i=0;i<160;i++){
    float h = height(p.xz, ITER_MARCH)*DEPTH - DEPTH;
    if(h + 0.01 > p.y) return distance(p, o);
    p += d * (p.y - h)*0.92 + d*0.0005;
    if(distance(p,s) > tl) break;
  }
  return distance(e, o);
}
void main(){
  vec2 uv = (gl_FragCoord.xy - 0.5*uRes)/uRes.y;
  vec3 ro = vec3(uTime*0.25, 2.4, uTime*0.6);
  float yaw = uMouse.x*0.10;
  vec3 fw = normalize(vec3(sin(yaw), -0.10 + uMouse.y*0.015, -cos(yaw)));
  vec3 rt = normalize(cross(fw, vec3(0,1,0))), up = cross(rt, fw);
  vec3 rd = normalize(uv.x*rt + uv.y*up + 1.6*fw);
  vec3 col;
  if(rd.y >= 0.0){ col = sky(rd); }
  else {
    float t0 = hitPlane(ro, rd, 0.0), t1 = hitPlane(ro, rd, -DEPTH);
    float dist = march(ro, rd, ro + rd*t0, ro + rd*t1);
    vec3 p = ro + rd*dist;
    vec3 n = normalAt(p.xz, 0.01);
    n = mix(n, vec3(0,1,0), 0.8*min(1.0, sqrt(dist*0.01)*1.1));
    float fr = 0.04 + 0.96*pow(1.0 - max(dot(-rd, n), 0.0), 5.0);
    vec3 R = reflect(rd, n); R.y = abs(R.y);
    vec3 refl = sky(R);
    vec3 deep = mix(vec3(0.02,0.11,0.17) + vec3(0.02,0.20,0.22)*(p.y + DEPTH)*0.45, vec3(0.003,0.010,0.025) + vec3(0.01,0.04,0.06)*(p.y + DEPTH)*0.3, uNight);
    col = mix(deep, refl, fr);
    col += mix(vec3(1.0,0.82,0.5)*2.2, vec3(0.75,0.82,1.0)*1.4, uNight)*pow(max(dot(R, lightDir()),0.0), 700.0);
    col = mix(col, sky(vec3(rd.x, 0.0, rd.z)), smoothstep(30.0, 220.0, dist)*0.85);
  }
  col = col/(1.0+col*0.35);
  col = pow(col, vec3(0.92));
  float v = smoothstep(1.25, 0.3, length(uv*vec2(0.85,1.0)));
  gl_FragColor = vec4(col*mix(0.55,1.0,v), 1.0);
}`;
const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }`;

export function Ocean({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!;
    const gl = c.getContext("webgl", { antialias: false, powerPreference: "high-performance" });
    if (!gl) return;
    const sh = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); return s; };
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pr = gl.createProgram()!;
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(pr); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,3,-1,-1,3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uRes = gl.getUniformLocation(pr, "uRes"), uTime = gl.getUniformLocation(pr, "uTime"), uMouse = gl.getUniformLocation(pr, "uMouse"), uNight = gl.getUniformLocation(pr, "uNight");
    const night = { v: document.documentElement.dataset.theme === "night" ? 1 : 0, t: 0 };
    night.t = night.v;
    const mo = new MutationObserver(() => { night.t = document.documentElement.dataset.theme === "night" ? 1 : 0; if (reduce) { night.v = night.t; draw(0); } });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    const scale = Math.min(window.devicePixelRatio, 1.5) * (innerWidth < 768 ? 0.5 : 0.62);
    const resize = () => { c.width = Math.round(c.clientWidth*scale); c.height = Math.round(c.clientHeight*scale); gl.viewport(0,0,c.width,c.height); };
    resize(); addEventListener("resize", resize);

    const m = { x: 0, y: 0, tx: 0, ty: 0 };
    const onMove = (e: PointerEvent) => { m.tx = (e.clientX/innerWidth)*2-1; m.ty = -((e.clientY/innerHeight)*2-1); };
    addEventListener("pointermove", onMove, { passive: true });

    let visible = true, raf = 0; const t0 = performance.now();
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible && !reduce) loop(); });
    io.observe(c);
    const draw = (t: number) => {
      m.x += (m.tx-m.x)*0.04; m.y += (m.ty-m.y)*0.04;
      gl.uniform2f(uRes, c.width, c.height); gl.uniform1f(uTime, 12 + t); gl.uniform2f(uMouse, m.x, m.y);
      night.v += (night.t - night.v) * 0.05; gl.uniform1f(uNight, night.v);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const loop = () => { cancelAnimationFrame(raf); const f = () => { if (!visible || document.hidden) return; draw((performance.now()-t0)/1000); raf = requestAnimationFrame(f); }; f(); };
    if (reduce) draw(0); else loop();
    const onVis = () => { if (!document.hidden && !reduce) loop(); };
    document.addEventListener("visibilitychange", onVis);
    c.dataset.ready = "1";
    return () => { mo.disconnect(); cancelAnimationFrame(raf); io.disconnect(); removeEventListener("resize", resize); removeEventListener("pointermove", onMove); document.removeEventListener("visibilitychange", onVis); };
  }, []);
  return <canvas ref={ref} aria-hidden className={className} />;
}
