/* eslint-disable */
/*
 * TMX background engine: a WebGL2 ASCII-gradient field (field pass, halo blur, glyph composite).
 * Ported from the TMX Go redesign kit (same owner). Standalone: no app store, no CSS file, no network.
 * Changes for the registry: `maxFps` frame cap, `paused` prop, live reduced-motion, inline container styles.
 * Plain JS (shader plumbing); the typed API is ./background-engine.d.ts and ./background.tsx.
 */
import { useEffect, useRef } from 'react';

const MAX_COLORS = 8;
const MAX_CLICKS = 4;
const MAX_TRAIL = 24;
const CLICK_LIFE = 1.2;
const TRAIL_LIFE = 0.7;
const TRAIL_STEP = 0.015;
const INTRO_SECONDS = 2.4;
const ATLAS_CELL_W = 60;
const ATLAS_CELL_H = 100;
const ATLAS_COLUMNS = 16;
const FONT_SCALE = 0.78;
const DEFAULT_COLORS = ['#1e3fd8', '#f6f8ff', '#a5d8ff', '#38bdf8'];
const DEFAULT_CHARACTERS = ' =+xX0S8#@';
const DEFAULT_FONT = '"Geist Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
const SHAPES = { horizon: 0, pinch: 1, rise: 2, eclipse: 3, meadow: 4, sakura: 5, matrix: 6, blackhole: 7 };
const CLICK_EFFECTS = { none: 0, wave: 1, burst: 2 };

const VERTEX = `#version 300 es
out vec2 vUv;
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  vUv = p;
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const COMMON = `
float hash12(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
`;

const FIELD = `#version 300 es
precision highp float;
precision highp int;
uniform float uAspect;
uniform float uTime;
uniform int uShape;
uniform int uShapeB;
uniform float uMorph;
uniform vec3 uRamp[8];
uniform int uCount;
uniform float uScale;
uniform float uSoftness;
uniform float uFlow;
uniform vec2 uSeed;
uniform vec4 uTrail[24];
uniform float uRadius;
uniform vec4 uClicks[4];
uniform int uClickEffect;
uniform float uIntro;
uniform float uFrame;
uniform sampler2D uImage;
uniform float uHasImage;
uniform float uGrid;
uniform vec4 uGridInfo;
uniform vec4 uImgFit;
uniform vec4 uImgTune;
uniform float uImgOriginal;
in vec2 vUv;
layout(location = 0) out vec4 outColor;
layout(location = 1) out vec4 outAux;
${COMMON}
vec2 hash22(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.103, 0.0973));
  q += dot(q, q.yzx + 33.33);
  return fract((q.xx + q.yz) * q.zy) * 2.0 - 1.0;
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float a = dot(hash22(i), f);
  float b = dot(hash22(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0));
  float c = dot(hash22(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0));
  float d = dot(hash22(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0));
  return 0.5 + 0.5 * mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

vec3 labToRgb(vec3 lab) {
  float l = lab.x + 0.3963377774 * lab.y + 0.2158037573 * lab.z;
  float m = lab.x - 0.1055613458 * lab.y - 0.0638541728 * lab.z;
  float s = lab.x - 0.0894841775 * lab.y - 1.2914855480 * lab.z;
  l = l * l * l;
  m = m * m * m;
  s = s * s * s;
  return vec3(
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s
  );
}

vec3 encode(vec3 c) {
  c = clamp(c, 0.0, 1.0);
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
}

vec3 horizon(vec2 p, float time, out float order) {
  float span = 0.5 * max(uAspect, 1.0);
  float x = p.x / span;
  float arch = -0.17 - 0.2 * x * x + 0.02 * sin(time * 0.6);
  float soft = mix(0.05, 0.22, uSoftness);
  float edge = p.y - arch;
  float rim = 0.38 * smoothstep(-soft, 0.42, edge);
  vec2 sun = vec2(0.08 * sin(time * 0.31) * span, 0.58);
  float spread = length((p - sun) / vec2(0.95 * span, 0.75));
  float sky = mix(0.55, 1.0, smoothstep(0.2, 0.95, spread));
  order = clamp(edge * 1.3, 0.0, 1.0);
  return vec3(rim, sky, smoothstep(0.18, 0.62, edge));
}

vec3 pinch(vec2 p, float time, out float order) {
  float span = 0.5 * max(uAspect, 0.75);
  float x = p.x / span;
  float sway = 0.02 * sin(x * 1.7 + time * 0.55);
  float breathe = 1.0 + 0.06 * sin(time * 0.8);
  float width = (0.13 + 0.22 * x * x) * breathe * mix(0.85, 1.2, uSoftness);
  float y = abs(p.y - sway) / width;
  float t = exp(-pow(y, 2.2)) * (0.42 + 0.58 * exp(-x * x * 1.8));
  order = clamp(abs(p.y - sway) * 2.4 + abs(x) * 0.3, 0.0, 1.0);
  return vec3(t, t, 0.0);
}

vec3 rise(vec2 p, float time, out float order) {
  float wide = max(uAspect, 0.9);
  vec2 center = vec2(0.05 * sin(time * 0.45) * wide, -0.7);
  vec2 radius = vec2(0.82 * wide, 0.64 * (1.0 + 0.04 * sin(time * 0.8)));
  float d = length((p - center) / radius);
  float soft = mix(0.6, 1.15, uSoftness);
  float t = clamp(pow(clamp(1.0 - d, 0.0, 1.0), soft) * 1.35, 0.0, 1.0);
  order = clamp((d - 0.2) * 1.3, 0.0, 1.0);
  return vec3(t, t, 0.0);
}

vec3 eclipse(vec2 p, float time, out float order) {
  float fit = min(1.0, uAspect * 1.25);
  // the corona keeps moving on its own (it used to be ~1.5% breathing + a slow ray drift: after the intro it looked stopped)
  float r = 0.23 * fit * (1.0 + 0.03 * sin(time * 0.9) + 0.012 * sin(time * 2.3 + 1.0));
  float angle = atan(p.y, p.x);
  vec2 ray = vec2(cos(angle), sin(angle));
  float rays = noise(ray * 2.2 + vec2(time * 0.32, -time * 0.24)) * 0.55 + noise(ray * 4.6 - vec2(time * 0.5, time * 0.37) + 7.0) * 0.35 + 0.5;
  float d = length(p) - r;
  float reach = mix(0.07, 0.15, uSoftness) * rays * fit;
  float t = smoothstep(-0.006, 0.006 + 0.02 * uSoftness, d) * exp(-max(d, 0.0) / reach);
  order = clamp(d * 2.0, 0.0, 1.0);
  return vec3(t, t, 0.0);
}


float gFlower = 0.0;
vec3 slot(int i) { return uRamp[min(i, uCount - 1)]; }

float ridgeH(float x, float seed, float amp, float freq, float base, float t) {
  return base + amp * (0.55 * sin(x * freq + seed + 0.3 * sin(t * 0.15 + seed))
    + 0.3 * sin(x * freq * 2.1 + seed * 1.7) + 0.15 * sin(x * freq * 4.3 + seed * 2.3));
}

// Palette slots: 0 shadow grass, 1 grass, 2 sunlit grass, 3 flowers/clouds, 4 sky at horizon, 5 sky high
void meadow(vec2 p, float time, out float order, out vec3 lab, out float alpha, out float lum) {
  float g = uGrid;
  gFlower = 0.0;
  order = clamp((p.y + 0.5) * 0.9, 0.0, 1.0);

  float sy = smoothstep(-0.05, 0.55, p.y);
  float drift = time * 0.06;
  float cl = noise(vec2(p.x * 1.1 + drift, p.y * 5.0 + 3.0)) * 0.6 + noise(vec2(p.x * 2.4 + drift * 1.7, p.y * 9.0)) * 0.4;
  cl = smoothstep(0.52, 0.8, cl) * smoothstep(0.0, 0.25, p.y) * (1.0 - smoothstep(0.35, 0.55, p.y));
  lab = mix(slot(4), slot(5), sy);
  lab = mix(lab, slot(3), cl * 0.5);
  alpha = 1.0;
  lum = 0.1 + 0.06 * (1.0 - sy) + 0.5 * cl;

  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float depth = fi / 2.0;
    float amp = mix(0.035, 0.085, depth);
    float freq = mix(2.6, 1.5, depth);
    float base = 0.05 - 0.135 * fi;
    float seed = 1.3 + fi * 2.1 + uSeed.x * 0.2;
    float x = p.x + fi * 1.7;
    float r = ridgeH(x, seed, amp, freq, base, time);
    if (p.y < r) {
      float slope = (ridgeH(x + 0.01, seed, amp, freq, base, time) - r) / 0.01;
      float below = r - p.y;
      float wind = sin(x * (2.0 + fi * 1.2) - time * 1.6 + p.y * 3.0 + noise(vec2(x * 2.0, p.y * 3.0)) * 2.0) * 0.5 + 0.5;
      float cell = g * mix(0.55, 1.0, depth);
      vec2 gp = vec2(x * cell * 0.7 + sin(time * 1.3 + p.y * 6.0 + x * 3.0) * uFlow * 1.2 * (0.4 + depth), p.y * cell * 1.5);
      float fine = noise(gp);
      float shade = 0.5 - slope * 0.45 + (wind - 0.5) * (0.3 + 0.5 * uFlow) + 0.3 * exp(-below * 25.0);
      shade = clamp(shade + (fine - 0.5) * 0.8, 0.0, 1.0);
      vec3 c = mix(slot(0), slot(1), smoothstep(0.1, 0.6, shade));
      c = mix(c, slot(2), smoothstep(0.55, 0.95, shade));
      c = mix(c, mix(slot(4), slot(2), 0.3), mix(0.65, 0.0, depth));

      vec2 fc = vec2(x, p.y) * g;
      float sway = sin(time * 1.8 + fc.y * 0.35 + fc.x * 0.12 + fi) * 0.7 * uFlow * (0.5 + depth);
      vec2 cc = floor(vec2(fc.x + sway, fc.y));
      float h = hash12(cc + fi * 17.3 + uSeed);
      float cluster = smoothstep(0.35, 0.75, noise(vec2(x * 3.0 + fi * 5.0, p.y * 7.0) + uSeed));
      float prob = cluster * mix(0.12, 0.4, depth) * smoothstep(0.01, 0.05, below);
      float fl = step(h, prob);

      lab = mix(c, slot(3), fl * 0.2);
      gFlower = fl;
      alpha = 1.0;
      lum = mix(0.2 + 0.6 * shade, 1.0, fl);
    }
  }
}

// Sakura lake. Slots: 0 deep violet shadow, 1 sky violet-blue, 2 sky pink, 3 glow/cream, 4 blossom pink, 5 blossom light, 6 branch
void skyScene(vec2 q, float time, out vec3 lab, out float lum) {
  float y0 = -0.08;
  float sy = smoothstep(-0.1, 0.5, q.y);
  vec2 gd = (q - vec2(0.1, 0.1)) * vec2(1.0, 1.6);
  float glow = exp(-dot(gd, gd) / 0.12);
  float cl = noise(vec2(q.x * 1.3 + time * 0.05, q.y * 4.0)) * 0.6 + noise(vec2(q.x * 3.0 + time * 0.09, q.y * 9.0 + 5.0)) * 0.4;
  float band = smoothstep(0.45, 0.8, cl);
  lab = mix(slot(2), slot(1), sy);
  lab = mix(lab, slot(3), glow * 0.8);
  lab = mix(lab, slot(1), band * 0.35 * (1.0 - glow));
  lum = 0.28 + 0.35 * glow + 0.18 * band + 0.1 * cl;

  float r1 = y0 + 0.02 + 0.13 * pow(1.0 - abs(noise(vec2(q.x * 3.4 + 1.7, 2.0)) * 2.0 - 1.0), 2.0) + 0.03 * noise(vec2(q.x * 14.0, 3.0));
  if (q.y < r1) {
    float h = r1 - q.y;
    lab = mix(mix(slot(1), slot(2), 0.25), mix(slot(1), slot(0), 0.5), smoothstep(0.0, 0.2, h));
    lum = 0.12 + 0.1 * smoothstep(0.0, 0.2, h) + 0.08 * noise(vec2(q.x * 20.0, q.y * 20.0));
  }
  float r2 = y0 + 0.012 + 0.03 * noise(vec2(q.x * 9.0, 4.0));
  if (q.y < r2) {
    lab = mix(slot(0), slot(2), 0.2 + 0.25 * noise(vec2(q.x * 25.0, q.y * 25.0)));
    lum = 0.14 + 0.1 * noise(vec2(q.x * 30.0, q.y * 30.0));
  }
}

float lobe(vec2 p, vec2 c, vec2 r) { return 1.0 - length((p - c) / r); }

void sakura(vec2 p, float time, out float order, out vec3 lab, out float alpha, out float lum) {
  float g = uGrid;
  float y0 = -0.08;
  float asp = max(uAspect, 1.0) * 0.5;
  alpha = 1.0;
  gFlower = 0.0;
  order = clamp(length(p) * 1.1, 0.0, 1.0);

  if (p.y > y0) {
    skyScene(p, time, lab, lum);
  } else {
    float d = y0 - p.y;
    vec2 rq = vec2(p.x + sin(p.y * 70.0 + time * 1.2) * 0.006 * (0.3 + d * 4.0) + noise(vec2(p.x * 6.0, p.y * 40.0 + time * 0.3)) * 0.01, y0 + d * 0.9);
    skyScene(rq, time, lab, lum);
    lab = mix(lab, slot(1), 0.2);
    float mist = exp(-d * 14.0);
    lab = mix(lab, slot(3), mist * 0.45);
    lum = lum * 0.75 + mist * 0.15;
    lum *= 0.85 + 0.3 * noise(vec2(p.x * 3.0 + time * 0.05, p.y * 70.0));
  }

  // branches
  float u = (p.x + asp) / asp;
  float yb = 0.10 + 0.22 * u - 0.08 * u * u + sin(time * 0.5 + u * 3.0) * 0.004 * uFlow;
  if (u > 0.0 && u < 1.05 && abs(p.y - yb) < 0.03 * (1.0 - u * 0.8) && u < 0.7) { lab = slot(6); lum = 0.4; }
  float u2 = (asp - p.x) / (asp * 0.55);
  float yb2 = 0.26 + 0.1 * u2 + sin(time * 0.5 + u2 * 3.0) * 0.004 * uFlow;
  if (u2 > 0.0 && u2 < 0.8 && abs(p.y - yb2) < 0.02 * (1.0 - u2 * 0.7)) { lab = slot(6); lum = 0.4; }

  // blossoms
  float m = max(lobe(p, vec2(-asp, 0.28), vec2(asp * 0.95, 0.42)),
            max(lobe(p, vec2(asp, 0.36), vec2(asp * 0.55, 0.32)),
                lobe(p, vec2(-asp, -0.38), vec2(asp * 0.3, 0.3))));
  float fn = noise(p * 5.0 + uSeed) * 0.5 + noise(p * 14.0) * 0.3;
  float bl = smoothstep(0.02, 0.12, m + (fn - 0.4) * 0.9);
  vec2 fc = p * g;
  float sway = sin(time * 1.4 + fc.y * 0.3 + fc.x * 0.11) * 0.6 * uFlow;
  vec2 cc = floor(vec2(fc.x + sway, fc.y));
  float h = hash12(cc + uSeed + 7.7);
  float present = step(hash12(cc + 13.1), bl);
  float t = clamp(0.3 + 0.7 * h + (noise(p * 9.0) - 0.5) * 0.5, 0.0, 1.0);
  if (present > 0.5) {
    lab = mix(slot(4), slot(5), t);
    lum = 0.5 + 0.5 * t;
  }
  // drifting petals
  vec2 pc = floor(vec2(fc.x + time * 1.5, fc.y + time * 2.5));
  if (hash12(pc + 3.3) < 0.012 && bl < 0.5) { lab = slot(5); lum = 1.0; gFlower = 1.0; }
}

// Glyph-grid aligned helpers: uGridInfo = (colW, rowH, offX, offY) in height units
// Matrix rain. Slots: 0 dim trail, 1 trail, 2 bright trail, 3 head
void matrix(vec2 p, float time, out float order, out vec3 lab, out float alpha, out float lum) {
  float k = floor((p.x - uGridInfo.z) / uGridInfo.x);
  float r = floor((-p.y - uGridInfo.w) / uGridInfo.y);
  float rows = 1.0 / uGridInfo.y;
  order = clamp(r / rows, 0.0, 1.0);
  gFlower = 0.0;
  lum = 0.0;
  float head = 0.0;
  for (int i = 0; i < 2; i++) {
    float fi = float(i);
    float h1 = hash12(vec2(k, 3.1 + fi * 7.7) + uSeed);
    float h2 = hash12(vec2(k, 9.3 + fi * 5.1) + uSeed);
    float speed = mix(5.0, 17.0, h1);
    float trail = mix(7.0, 26.0, h2);
    float cyc = rows + trail + 4.0 + h1 * 14.0;
    float pos = mod(time * speed + h2 * cyc * 7.0, cyc) - 2.0;
    float d = pos - r;
    if (d >= 0.0 && d < trail) {
      float b = d < 1.0 ? 1.0 : pow(1.0 - (d - 1.0) / (trail - 1.0), 1.7);
      if (b > lum) { lum = b; head = d < 1.0 ? 1.0 : 0.0; }
    }
  }
  lab = slot(0);
  alpha = 0.0;
  if (lum > 0.0) {
    float b = lum;
    lab = mix(slot(0), slot(1), smoothstep(0.0, 0.45, b));
    lab = mix(lab, slot(2), smoothstep(0.4, 0.95, b));
    lab = mix(lab, slot(3), head);
    gFlower = head;
    alpha = clamp(0.3 + 0.8 * b, 0.0, 1.0);
    float tick = floor(time * 10.0 + hash12(vec2(k, r)) * 10.0);
    float j = (hash12(vec2(k, r) + tick * 1.7) - 0.5) * 0.45;
    lum = head > 0.5 ? 1.0 : clamp(max(lum * 0.9 + j, 0.11), 0.0, 0.95);
  }
}

// Black hole. Slots: 0 outer disk, 1 orange, 2 yellow, 3 white-hot, 4 stars
void blackhole(vec2 p, float time, out float order, out vec3 lab, out float alpha, out float lum) {
  gFlower = 0.0;
  vec2 c = p - vec2(0.0, 0.02);
  float r = length(c);
  float a = atan(c.y, c.x);
  order = clamp(r * 1.3, 0.0, 1.0);

  float k = floor((p.x - uGridInfo.z) / uGridInfo.x);
  float rw = floor((-p.y - uGridInfo.w) / uGridInfo.y);
  float sh = hash12(vec2(k, rw) + uSeed + 11.3);
  float star = step(0.965, sh) * (0.25 + 0.45 * (0.5 + 0.5 * sin(time * 2.0 + sh * 80.0)));
  star *= smoothstep(0.17, 0.32, r);

  float hole = 1.0 - smoothstep(0.15, 0.172, r);
  float haze = exp(-r * r / 0.06) * (0.1 + 0.12 * noise(vec2(a * 3.0 + time * 0.3, r * 8.0)));

  vec2 pd = vec2(c.x, c.y * 3.6);
  float rd = length(pd);
  float ang = atan(pd.y, pd.x);
  float swirl = ang + time * 1.4 / (rd * 3.0 + 0.35);
  float streak = noise(vec2(swirl * 3.0, rd * 18.0)) * 0.6 + noise(vec2(swirl * 7.0, rd * 40.0)) * 0.4;
  float band = smoothstep(0.19, 0.27, rd) * (1.0 - smoothstep(0.34, 0.8, rd));
  float dop = 0.65 + 0.5 * clamp(-pd.x / max(rd, 0.01), -1.0, 1.0);
  float disk = band * (0.3 + 0.9 * streak) * dop;
  float vis = 1.0 - step(0.0, c.y) * (1.0 - smoothstep(0.155, 0.178, r));
  disk = min(disk * vis * 1.4, 0.9);

  float ring = 0.75 * exp(-pow((r - 0.186) / 0.016, 2.0));
  float arcN = noise(vec2(a * 4.0 + time * 0.5, r * 20.0));
  float arc = 1.3 * exp(-pow((r - 0.25) / 0.06, 2.0)) * (c.y > 0.0 ? 1.0 : 0.4) * (0.3 + 0.8 * arcN) * dop;

  float L = max(disk, max(arc * (1.0 - hole), ring));
  L = max(L, haze * (1.0 - hole));
  lum = clamp(max(L, star * (1.0 - hole)), 0.0, 1.0);

  lab = mix(slot(0), slot(1), smoothstep(0.0, 0.35, L));
  lab = mix(lab, slot(2), smoothstep(0.3, 0.7, L));
  lab = mix(lab, slot(3), smoothstep(0.7, 1.0, L));
  float starOnly = step(L + 0.02, star) * step(0.01, star);
  lab = mix(lab, slot(4), starOnly);
  gFlower = clamp(ring * 0.4 + smoothstep(0.82, 0.9, disk) * 0.12 + starOnly * 0.5, 0.0, 1.0);
  alpha = clamp(lum * 1.4, 0.0, 1.0);
}

vec4 tone(float t) {
  float x = smoothstep(0.3, 1.0, t) * float(uCount - 1);
  int index = int(floor(x));
  return vec4(mix(uRamp[index], uRamp[min(index + 1, uCount - 1)], fract(x)), smoothstep(0.0, 0.38, t));
}

vec3 pickShape(int s, vec2 q, float time, out float order) {
  if (s == 0) return horizon(q, time, order);
  if (s == 1) return pinch(q, time, order);
  if (s == 2) return rise(q, time, order);
  return eclipse(q, time, order);
}

void main() {
  vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0);
  float time = uTime;
  vec2 q = p / uScale;
  vec2 warp = vec2(
    noise(q * 1.6 + uSeed + vec2(0.0, time * 0.3)),
    noise(q * 1.6 + uSeed.yx + vec2(4.3, -time * 0.24))
  ) - 0.5;
  q += warp * uFlow * mix(uShape == 3 ? 0.04 : 0.18, uShapeB == 3 ? 0.04 : 0.18, uMorph);
  float order = 0.0;
  vec3 shape = vec3(0.0);
  vec3 imgColor = vec3(0.0);
  float imgLum = 0.0;
  vec3 mLab = vec3(0.0);
  float mA = 0.0;
  float mLum = 0.0;
  if (uHasImage > 0.5) {
    vec2 iq = (vUv - 0.5) / uScale;
    iq *= 1.0 - 0.012 * sin(time * 0.5);
    iq += warp * uFlow * 0.04;
    vec2 iuv = iq * uImgFit.xy + 0.5 + uImgFit.zw;
    float inside = step(0.0, iuv.x) * step(iuv.x, 1.0) * step(0.0, iuv.y) * step(iuv.y, 1.0);
    vec4 tex = texture(uImage, clamp(iuv, 0.0, 1.0));
    float l = dot(tex.rgb, vec3(0.2126, 0.7152, 0.0722));
    l = mix(l, 1.0 - l, uImgTune.z);
    float band = exp(-pow((vUv.x * 0.8 + vUv.y * 0.35 - fract(time * 0.12) * 1.8 + 0.2) / 0.12, 2.0));
    l += uImgTune.w * band * 0.3;
    l = clamp((l - 0.5) * uImgTune.x + 0.5 + uImgTune.y, 0.0, 1.0);
    float a = tex.a * inside;
    imgLum = l * a;
    imgColor = tex.rgb;
    order = clamp(length((vUv - 0.5) * vec2(uAspect, 1.0)) * 1.2, 0.0, 1.0);
  } else if (uShape == 7) {
    blackhole(p / uScale, time, order, mLab, mA, mLum);
  } else if (uShape == 6) {
    matrix(p, time, order, mLab, mA, mLum);
  } else if (uShape == 5) {
    sakura(p / uScale, time, order, mLab, mA, mLum);
  } else if (uShape == 4) {
    meadow(p / uScale, time, order, mLab, mA, mLum);
  } else {
    shape = pickShape(uShape, q, time, order);
    if (uMorph > 0.0) {
      // shape morph: the same field evaluated for the second shape and blended (uMorph 0..1, eased on the CPU)
      float orderB = 0.0;
      vec3 shapeB = pickShape(uShapeB, q, time, orderB);
      shape = mix(shape, shapeB, uMorph);
      order = mix(order, orderB, uMorph);
    }
  }

  float reveal = clamp((uIntro * 1.45 - order) / 0.45, 0.0, 1.0);
  reveal = reveal * reveal * (3.0 - 2.0 * reveal);

  float scramble = 0.0;
  for (int i = 0; i < 24; i++) {
    vec4 point = uTrail[i];
    if (point.z <= 0.0) continue;
    vec2 d = p - point.xy;
    scramble = max(scramble, point.z * exp(-dot(d, d) / (uRadius * uRadius)));
  }
  for (int i = 0; i < 4; i++) {
    vec4 c = uClicks[i];
    if (c.w <= 0.0) continue;
    float d = length(p - c.xy);
    if (uClickEffect == 1) {
      scramble = max(scramble, exp(-pow((d - c.z * 0.75) / 0.06, 2.0)) * c.w);
    } else if (uClickEffect == 2) {
      float size = 0.08 + 0.22 * (1.0 - exp(-c.z * 5.0));
      scramble = max(scramble, (1.0 - smoothstep(size * 0.6, size, d)) * c.w);
    }
  }
  vec3 color;
  float alpha;
  float lumOut = 0.0;
  if (uHasImage > 0.5) {
    float it = clamp(imgLum * mix(0.7, 1.0, reveal), 0.0, 1.0);
    if (uImgOriginal > 0.5) {
      color = clamp(imgColor * 1.1, 0.0, 1.0);
      alpha = smoothstep(0.0, 0.38, it) * reveal;
    } else {
      vec4 m = tone(it);
      color = encode(labToRgb(m.rgb));
      alpha = m.a * reveal;
    }
    lumOut = it;
  } else if (uShape >= 4) {
    color = encode(labToRgb(mLab));
    alpha = mA * reveal;
    lumOut = mLum * mix(0.7, 1.0, reveal);
  } else {
    vec2 t = clamp(shape.xy * mix(0.7, 1.0, reveal), 0.0, 1.0);
    vec4 mixed = mix(tone(t.x), tone(t.y), shape.z);
    color = encode(labToRgb(mixed.rgb));
    alpha = mixed.a * reveal;
  }
  float dither = (hash12(gl_FragCoord.xy + uFrame * 13.7) - 0.5) / 255.0;
  outColor = clamp(vec4(color * alpha + dither, alpha + dither), 0.0, 1.0);
  outAux = vec4(reveal, scramble, lumOut, (uShape >= 4 && uHasImage < 0.5) ? gFlower : 0.0);
}`;

const GLYPHS = `
uniform sampler2D uField;
uniform sampler2D uAux;
uniform sampler2D uAtlas;
uniform vec2 uResolution;
uniform vec2 uCell;
uniform vec2 uOffset;
uniform vec2 uAtlasGrid;
uniform float uCount;
uniform float uDensity;
uniform float uOpacity;
uniform float uFlicker;
uniform float uDepth;
uniform float uGlyphTime;
uniform float uSeedValue;
uniform float uLight;
uniform float uUseLum;
uniform float uGain;
${COMMON}
float sampleGlyph(float index, vec2 local, vec2 coord, float soft) {
  float column = mod(index, uAtlasGrid.x);
  float row = floor(index / uAtlasGrid.x);
  vec2 atlasUv = vec2((column + local.x) / uAtlasGrid.x, (row + 1.0 - local.y) / uAtlasGrid.y);
  vec2 continuous = coord / uAtlasGrid;
  float scale = exp2(soft);
  return textureGrad(uAtlas, atlasUv, dFdx(continuous) * scale, dFdy(continuous) * scale).a;
}

vec4 glyphAt(vec2 px) {
  vec2 coord = (px - uOffset) / uCell;
  vec2 cell = floor(coord);
  vec2 local = coord - cell;
  vec2 uv = clamp(((cell + 0.5) * uCell + uOffset) / uResolution, vec2(0.0), vec2(1.0));
  vec4 field = texture(uField, uv);
  vec4 aux = texture(uAux, uv);
  vec3 visible = uLight > 0.5 ? field.rgb + (1.0 - field.a) : field.rgb;
  float luma = dot(visible, vec3(0.2126, 0.7152, 0.0722));
  float value = uLight > 0.5 ? clamp((1.0 - luma) * 1.5, 0.0, 1.0) : luma;
  if (uUseLum > 0.5) value = aux.b;
  float pick = hash12(cell + uSeedValue * 7.31);
  float level = hash12(cell * 1.73 + 4.1 + uSeedValue);
  float tick = floor(uGlyphTime * 9.0 + level * 9.0);
  float wobble = (hash12(cell * 2.31 + tick * 17.7) - 0.5) * uFlicker * 0.4 + (level - 0.5) * 0.1;
  float tone = clamp(pow(value, 0.75) + wobble, 0.0, 1.0);
  float index = floor(tone * (uCount - 1.0) + 0.5);
  float decode = max(aux.g, 1.0 - aux.r);
  if (decode > 0.02) {
    float frame = floor(uGlyphTime * 20.0);
    if (hash12(cell * 3.7 + frame * 5.3) < decode * 1.25) index = 1.0 + floor(hash12(cell + frame * 1.37) * (uCount - 1.0));
  }
  float present = step(pick, uDensity * mix(1.0, 0.3 + tone * 1.1, 0.55));
  float cutoff = smoothstep(0.03, 0.1, value);
  float focus = step(hash12(cell * 0.71 + 9.2 + uSeedValue), uDepth);
  float coverage = sampleGlyph(index, local, coord, focus * 1.2);
  float alpha = uOpacity * present * cutoff * coverage * mix(1.0, 0.35 + 0.65 * level, 0.55) * (1.0 - focus * 0.5);
  if (uLight < 0.5) {
    vec3 light = mix(field.rgb * uGain + vec3(0.03) * field.a, vec3(0.95, 0.95, 0.9) * field.a, aux.a * 0.9);
    return vec4(light * alpha, 0.6 * field.a * alpha);
  }
  vec3 ink = visible * 0.8;
  return vec4(ink * alpha, alpha);
}
`;

const HALO = `#version 300 es
precision highp float;
uniform float uDownscale;
in vec2 vUv;
out vec4 outColor;
${GLYPHS}
void main() {
  outColor = glyphAt(gl_FragCoord.xy * uDownscale);
}`;

const BLUR = `#version 300 es
precision highp float;
uniform sampler2D uSource;
uniform vec2 uStep;
in vec2 vUv;
out vec4 outColor;
void main() {
  vec4 sum = texture(uSource, vUv) * 0.2270270270;
  sum += texture(uSource, vUv + uStep * 1.3846153846) * 0.3162162162;
  sum += texture(uSource, vUv - uStep * 1.3846153846) * 0.3162162162;
  sum += texture(uSource, vUv + uStep * 3.2307692308) * 0.0702702703;
  sum += texture(uSource, vUv - uStep * 3.2307692308) * 0.0702702703;
  outColor = sum;
}`;

const COMPOSITE = `#version 300 es
precision highp float;
uniform sampler2D uHalo;
uniform float uGlow;
uniform float uGradient;
uniform float uGrain;
uniform float uFrame;
in vec2 vUv;
out vec4 outColor;
${GLYPHS}
void main() {
  vec4 base = texture(uField, vUv) * uGradient;
  vec4 glyph = glyphAt(gl_FragCoord.xy);
  vec4 halo = texture(uHalo, vUv) * uGlow;
  vec4 color;
  if (uLight < 0.5) {
    color = base + glyph + halo;
  } else {
    color = glyph + base * (1.0 - glyph.a);
    color += halo * 0.6 * (1.0 - color.a);
  }
  float grain = (hash12(gl_FragCoord.xy + uFrame * vec2(17.0, 59.0)) + hash12(gl_FragCoord.xy * 1.31 + uFrame * 7.0) - 1.0) * uGrain;
  float body = clamp(color.a, 0.0, 1.0);
  color.rgb += grain * (0.25 + body) * 0.5;
  color.a = clamp(color.a, 0.0, 1.0);
  color.rgb = clamp(color.rgb, 0.0, color.a);
  outColor = color;
}`;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const toLinear = value => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);

const toLab = ([r, g, b]) => {
  const lr = toLinear(r);
  const lg = toLinear(g);
  const lb = toLinear(b);
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  ];
};

const compile = (gl, type, source) => {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return shader;
};

const link = (gl, fragmentSource) => {
  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentSource);
  const program = gl.createProgram();
  if (!vertex || !fragment || !program) return null;
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  return { program, uniforms: {} };
};

const resolve = (gl, item) => {
  if (!gl.getProgramParameter(item.program, gl.LINK_STATUS)) return false;
  const count = gl.getProgramParameter(item.program, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < count; i++) {
    const info = gl.getActiveUniform(item.program, i);
    if (!info) continue;
    const name = info.name.replace(/\[0\]$/, '');
    item.uniforms[name] = gl.getUniformLocation(item.program, name);
  }
  return true;
};

const createTarget = (gl, count) => {
  const textures = Array.from({ length: count }, () => {
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return texture;
  });
  return { textures, framebuffer: gl.createFramebuffer(), width: 0, height: 0 };
};

const sizeTarget = (gl, target, width, height) => {
  if (target.width === width && target.height === height) return;
  target.width = width;
  target.height = height;
  gl.bindFramebuffer(gl.FRAMEBUFFER, target.framebuffer);
  target.textures.forEach((texture, i) => {
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, texture, 0);
  });
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
};

const buildAtlas = (gl, characters, fontFamily) => {
  const list = [...new Set([...characters].filter(char => char !== '\n' && char !== '\r'))];
  if (!list.length) list.push(' ');
  const font = `300 ${Math.round(ATLAS_CELL_H * FONT_SCALE)}px ${fontFamily}`;
  const columns = Math.min(ATLAS_COLUMNS, list.length);
  const rows = Math.ceil(list.length / columns);
  const canvas = document.createElement('canvas');
  canvas.width = ATLAS_CELL_W * columns;
  canvas.height = ATLAS_CELL_H * rows;
  const context = canvas.getContext('2d');
  if (context) {
    context.font = font;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillStyle = '#fff';
    list.forEach((char, index) => {
      const column = index % columns;
      const row = Math.floor(index / columns);
      context.fillText(char, column * ATLAS_CELL_W + ATLAS_CELL_W / 2, row * ATLAS_CELL_H + ATLAS_CELL_H / 2 + 3);
    });
  }
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return { texture, count: list.length, grid: [columns, rows] };
};

const GradientASCIIImpl = ({
  colors = DEFAULT_COLORS,
  shape = 'horizon',
  characters = DEFAULT_CHARACTERS,
  cellSize = 18,
  density = 0.8,
  glyphOpacity = 0.85,
  glow = 0.2,
  depthOfField = 0,
  flicker = 0.2,
  softness = 0.5,
  scale = 1,
  flow = 0.5,
  speed = 1,
  gradientOpacity = 0.9,
  grain = 0.08,
  variation = 0,
  mouseInteraction = true,
  scrambleRadius = 0.1,
  clickEffect = 'wave',
  intro = true,
  lightMode = false,
  fontFamily = DEFAULT_FONT,
  image = '',
  imageFit = 'cover',
  imageColors = 'ramp',
  imageContrast = 1.15,
  imageBrightness = 0,
  imageInvert = false,
  imageSweep = 0,
  imageOffset = [0, 0],
  dpr,
  maxFps = 0,
  paused = false,
  controller,
  className = '',
  style,
  ...rest
}) => {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const wakeRef = useRef(null);
  const palette = (Array.isArray(colors) && colors.length ? colors : DEFAULT_COLORS).slice(0, MAX_COLORS);
  const settings = {
    colors: palette.length > 1 ? palette : [palette[0], palette[0]],
    shape: SHAPES[shape] ?? 0,
    characters: characters || DEFAULT_CHARACTERS,
    cellSize: clamp(cellSize, 6, 64),
    density: clamp(density, 0, 1),
    glyphOpacity: clamp(glyphOpacity, 0, 1),
    glow: clamp(glow, 0, 2),
    depthOfField: clamp(depthOfField, 0, 1),
    flicker: clamp(flicker, 0, 1),
    softness: clamp(softness, 0, 1),
    scale: clamp(scale, 0.4, 2.5),
    flow: clamp(flow, 0, 2),
    speed: Math.max(0, speed),
    gradientOpacity: clamp(gradientOpacity, 0, 1),
    grain: clamp(grain, 0, 0.4),
    variation: Math.max(0, variation),
    mouseInteraction,
    scrambleRadius: clamp(scrambleRadius, 0.02, 0.4),
    clickEffect: CLICK_EFFECTS[clickEffect] ?? 1,
    intro,
    lightMode,
    fontFamily: fontFamily || DEFAULT_FONT,
    image: image || '',
    imageFit,
    imageOriginal: imageColors === 'original',
    imageContrast: clamp(imageContrast, 0.2, 3),
    imageBrightness: clamp(imageBrightness, -0.5, 0.5),
    imageInvert,
    imageSweep: clamp(imageSweep, 0, 1),
    imageOffset,
    dpr,
    maxFps: Math.max(0, maxFps),
    paused: !!paused
  };
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    const gl = canvas?.getContext('webgl2', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false
    });
    if (!container || !canvas || !gl) return undefined;

    const parallel = gl.getExtension('KHR_parallel_shader_compile');
    const field = link(gl, FIELD);
    const halo = link(gl, HALO);
    const blur = link(gl, BLUR);
    const composite = link(gl, COMPOSITE);
    if (!field || !halo || !blur || !composite) return undefined;
    const programs = [field, halo, blur, composite];
    if (!parallel && !programs.every(item => resolve(gl, item))) {
      programs.forEach(item => gl.deleteProgram(item.program));
      return undefined;
    }
    const vao = gl.createVertexArray();
    const fieldTarget = createTarget(gl, 2);
    const haloA = createTarget(gl, 1);
    const haloB = createTarget(gl, 1);

    const probe = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    const colorCache = new Map();
    const parse = value => {
      const key = String(value);
      const cached = colorCache.get(key);
      if (cached) return cached;
      let rgb = [0, 0, 0];
      if (probe) {
        probe.clearRect(0, 0, 1, 1);
        probe.fillStyle = '#000000';
        probe.fillStyle = key;
        probe.fillRect(0, 0, 1, 1);
        const [r, g, b] = probe.getImageData(0, 0, 1, 1).data;
        rgb = [r / 255, g / 255, b / 255];
      }
      colorCache.set(key, rgb);
      return rgb;
    };

    let reduce = /[?&]still=1/.test(window.location.search + window.location.hash) || (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
    const still = () => reduce || settingsRef.current.paused;
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const onMotion = () => { reduce = mq.matches; wake(); };
    mq?.addEventListener?.('change', onMotion);
    const view = { width: 1, height: 1, ratio: 1 };
    const ramp = new Float32Array(MAX_COLORS * 3);
    const clickData = new Float32Array(MAX_CLICKS * 4);
    const clicks = [];
    const trailData = new Float32Array(MAX_TRAIL * 4);
    const trail = [];
    const pointer = { x: 0, y: 0, inside: false };
    let atlas = null;
    let atlasKey = '';
    let paletteKey = '';
    let time = 0;
    let glyphTime = 0;
    let morph = null; // { to, dur, t, done, resolve }: a running shape morph (settings.shape -> to)
    let introClock = settingsRef.current.intro && !reduce ? 0 : 1;
    let frameSeed = 0;
    let grainClock = 0;
    let raf = 0;
    let last = 0;
    let visible = true;
    let disposed = false;
    let ready = !parallel;
    let imgTex = null;
    let imgKey = '';
    let imgReady = false;
    const imgSize = { w: 1, h: 1 };
    const blank = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, blank);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0]));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    const linked = () =>
      !parallel || programs.every(item => gl.getProgramParameter(item.program, parallel.COMPLETION_STATUS_KHR));

    const release = () => {
      if (gl.isContextLost()) return;
      if (!ready && !linked()) {
        requestAnimationFrame(release);
        return;
      }
      programs.forEach(item => gl.deleteProgram(item.program));
    };

    const syncAtlas = () => {
      const s = settingsRef.current;
      const key = `${s.fontFamily}|${s.characters}`;
      if (key === atlasKey && atlas) return;
      atlasKey = key;
      if (atlas) gl.deleteTexture(atlas.texture);
      atlas = buildAtlas(gl, s.characters, s.fontFamily);
      document.fonts?.load?.(`300 64px ${s.fontFamily}`, s.characters).then(
        () => {
          if (disposed || atlasKey !== key) return;
          if (atlas) gl.deleteTexture(atlas.texture);
          atlas = buildAtlas(gl, s.characters, s.fontFamily);
          draw();
        },
        () => {}
      );
    };

    const syncImage = () => {
      const src = settingsRef.current.image;
      if (src === imgKey) return;
      imgKey = src;
      imgReady = false;
      if (imgTex) {
        gl.deleteTexture(imgTex);
        imgTex = null;
      }
      if (!src) return;
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        if (disposed || imgKey !== src) return;
        const tex = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, img);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        imgTex = tex;
        imgSize.w = img.naturalWidth || 1;
        imgSize.h = img.naturalHeight || 1;
        imgReady = true;
        draw();
        wake();
      };
      img.onerror = () => {
        if (imgKey === src) imgKey = '';
      };
      img.src = src;
    };

    const syncPalette = () => {
      const s = settingsRef.current;
      const key = s.colors.join(',');
      if (key === paletteKey) return;
      paletteKey = key;
      s.colors.forEach((color, i) => ramp.set(toLab(parse(color)), i * 3));
    };

    const bindGlyphs = (program, width, height) => {
      if (!atlas) return;
      const s = settingsRef.current;
      const u = program.uniforms;
      const cellH = s.cellSize * view.ratio;
      const cellW = cellH * (ATLAS_CELL_W / ATLAS_CELL_H);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, fieldTarget.textures[0]);
      gl.uniform1i(u.uField, 0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, fieldTarget.textures[1]);
      gl.uniform1i(u.uAux, 1);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, atlas.texture);
      gl.uniform1i(u.uAtlas, 2);
      gl.uniform2f(u.uResolution, width, height);
      gl.uniform2f(u.uCell, cellW, cellH);
      gl.uniform2f(
        u.uOffset,
        (width - Math.ceil(width / cellW) * cellW) / 2,
        (height - Math.ceil(height / cellH) * cellH) / 2
      );
      gl.uniform2f(u.uAtlasGrid, atlas.grid[0], atlas.grid[1]);
      gl.uniform1f(u.uCount, atlas.count);
      gl.uniform1f(u.uDensity, s.density);
      gl.uniform1f(u.uOpacity, s.glyphOpacity);
      gl.uniform1f(u.uFlicker, still() ? 0 : s.flicker);
      gl.uniform1f(u.uDepth, s.depthOfField);
      gl.uniform1f(u.uGlyphTime, glyphTime);
      gl.uniform1f(u.uSeedValue, s.variation);
      gl.uniform1f(u.uLight, s.lightMode ? 1 : 0);
      gl.uniform1f(u.uUseLum, (imgReady && imgTex) || s.shape >= 4 ? 1 : 0);
      gl.uniform1f(u.uGain, s.shape >= 4 && !(imgReady && imgTex) ? (s.shape === 7 ? 1.8 : 3.0) : 0.55);
    };

    const draw = () => {
      if (!ready) return;
      const s = settingsRef.current;
      const aspect = view.width / view.height;
      syncAtlas();
      syncPalette();
      syncImage();
      gl.bindVertexArray(vao);
      gl.disable(gl.BLEND);

      gl.bindFramebuffer(gl.FRAMEBUFFER, fieldTarget.framebuffer);
      gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
      gl.viewport(0, 0, fieldTarget.width, fieldTarget.height);
      gl.useProgram(field.program);
      const fu = field.uniforms;
      gl.uniform1f(fu.uAspect, aspect);
      gl.uniform1f(fu.uTime, time);
      if (morph && morph.done && s.shape === morph.to) morph = null; // the prop caught up: from here the base shape is the target
      const mt = morph ? morph.t : 0;
      gl.uniform1i(fu.uShape, s.shape);
      gl.uniform1i(fu.uShapeB, morph ? morph.to : s.shape);
      gl.uniform1f(fu.uMorph, morph && s.shape < 4 && morph.to < 4 ? mt * mt * (3 - 2 * mt) : 0);
      gl.uniform3fv(fu.uRamp, ramp);
      gl.uniform1i(fu.uCount, s.colors.length);
      gl.uniform1f(fu.uScale, s.scale);
      gl.uniform1f(fu.uSoftness, s.softness);
      gl.uniform1f(fu.uFlow, s.flow);
      gl.uniform2f(fu.uSeed, s.variation * 3.17, s.variation * 1.91);
      gl.uniform4fv(fu.uTrail, trailData);
      gl.uniform1f(fu.uRadius, s.scrambleRadius);
      gl.uniform4fv(fu.uClicks, clickData);
      gl.uniform1i(fu.uClickEffect, s.clickEffect);
      gl.uniform1f(fu.uIntro, introClock);
      gl.uniform1f(fu.uFrame, frameSeed);
      const hasImage = imgReady && !!imgTex;
      gl.uniform1f(fu.uHasImage, hasImage ? 1 : 0);
      gl.uniform1f(fu.uGrid, view.height / s.cellSize);
      {
        const gcH = s.cellSize * view.ratio, gcW = gcH * (ATLAS_CELL_W / ATLAS_CELL_H);
        const GW = canvas.width, GH = canvas.height;
        const gox = (GW - Math.ceil(GW / gcW) * gcW) / 2, goy = (GH - Math.ceil(GH / gcH) * gcH) / 2;
        gl.uniform4f(fu.uGridInfo, gcW / GH, gcH / GH, gox / GH - GW / (2 * GH), goy / GH - 0.5);
      }
      gl.activeTexture(gl.TEXTURE4);
      gl.bindTexture(gl.TEXTURE_2D, hasImage ? imgTex : blank);
      gl.uniform1i(fu.uImage, 4);
      const ia = imgSize.w / imgSize.h;
      const wide = aspect > ia;
      const contain = s.imageFit === 'contain';
      const fx = contain ? (wide ? aspect / ia : 1) : wide ? 1 : aspect / ia;
      const fy = contain ? (wide ? 1 : ia / aspect) : wide ? ia / aspect : 1;
      gl.uniform4f(fu.uImgFit, fx, fy, s.imageOffset[0] || 0, s.imageOffset[1] || 0);
      gl.uniform4f(fu.uImgTune, s.imageContrast, s.imageBrightness, s.imageInvert ? 1 : 0, s.imageSweep);
      gl.uniform1f(fu.uImgOriginal, s.imageOriginal ? 1 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      const glowing = s.glow > 0.001;
      if (glowing) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, haloA.framebuffer);
        gl.drawBuffers([gl.COLOR_ATTACHMENT0]);
        gl.viewport(0, 0, haloA.width, haloA.height);
        gl.useProgram(halo.program);
        bindGlyphs(halo, canvas.width, canvas.height);
        gl.uniform1f(halo.uniforms.uDownscale, canvas.width / haloA.width);
        gl.drawArrays(gl.TRIANGLES, 0, 3);

        gl.useProgram(blur.program);
        gl.activeTexture(gl.TEXTURE0);
        gl.uniform1i(blur.uniforms.uSource, 0);
        gl.bindFramebuffer(gl.FRAMEBUFFER, haloB.framebuffer);
        gl.bindTexture(gl.TEXTURE_2D, haloA.textures[0]);
        gl.uniform2f(blur.uniforms.uStep, 1 / haloA.width, 0);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.bindFramebuffer(gl.FRAMEBUFFER, haloA.framebuffer);
        gl.bindTexture(gl.TEXTURE_2D, haloB.textures[0]);
        gl.uniform2f(blur.uniforms.uStep, 0, 1 / haloA.height);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }

      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(composite.program);
      bindGlyphs(composite, canvas.width, canvas.height);
      const cu = composite.uniforms;
      gl.activeTexture(gl.TEXTURE3);
      gl.bindTexture(gl.TEXTURE_2D, haloA.textures[0]);
      gl.uniform1i(cu.uHalo, 3);
      gl.uniform1f(cu.uGlow, glowing ? s.glow : 0);
      gl.uniform1f(cu.uGradient, s.gradientOpacity);
      gl.uniform1f(cu.uGrain, s.grain);
      gl.uniform1f(cu.uFrame, frameSeed);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const resize = () => {
      const s = settingsRef.current;
      view.width = Math.max(1, container.clientWidth);
      view.height = Math.max(1, container.clientHeight);
      view.ratio = Math.min(s.dpr || window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(view.width * view.ratio));
      canvas.height = Math.max(1, Math.round(view.height * view.ratio));
      sizeTarget(
        gl,
        fieldTarget,
        Math.max(1, Math.round(canvas.width / 2)),
        Math.max(1, Math.round(canvas.height / 2))
      );
      const haloWidth = Math.max(1, Math.round(canvas.width / 4));
      const haloHeight = Math.max(1, Math.round(canvas.height / 4));
      sizeTarget(gl, haloA, haloWidth, haloHeight);
      sizeTarget(gl, haloB, haloWidth, haloHeight);
      draw();
      wake();
    };

    const updateInput = dt => {
      trail.forEach(point => {
        point.age += dt;
      });
      while (trail.length && trail[trail.length - 1].age > TRAIL_LIFE) trail.pop();
      for (let i = 0; i < MAX_TRAIL; i++) {
        const point = trail[i];
        if (!point) {
          trailData[i * 4 + 2] = 0;
          continue;
        }
        const k = 1 - point.age / TRAIL_LIFE;
        trailData.set([point.x, point.y, k * k, 0], i * 4);
      }
      clicks.forEach(click => {
        click.age += dt;
      });
      while (clicks.length && clicks[clicks.length - 1].age > (clicks[clicks.length - 1].life || CLICK_LIFE)) clicks.pop();
      for (let i = 0; i < MAX_CLICKS; i++) {
        const click = clicks[i];
        if (!click) {
          clickData[i * 4 + 3] = 0;
          continue;
        }
        const life = click.life || CLICK_LIFE;
        const k = click.age / life;
        const envelope = Math.min(1, click.age / 0.08) * (click.soft ? 1 - k : (1 - k) * (1 - k));
        clickData.set([click.x, click.y, click.age * (click.speed ? click.speed / 0.75 : 1), envelope], i * 4);
      }
    };

    const frame = now => {
      raf = 0;
      if (disposed || !visible || document.hidden) return;
      const cap = settingsRef.current.maxFps;
      if (cap > 0 && last && now - last < 1000 / cap - 2 && ready && !still()) {
        raf = requestAnimationFrame(frame);
        return;
      }
      if (!ready) {
        if (!gl.isContextLost() && !linked()) {
          raf = requestAnimationFrame(frame);
          return;
        }
        if (!programs.every(item => resolve(gl, item))) {
          dispose();
          return;
        }
        ready = true;
      }
      const s = settingsRef.current;
      const dt = last ? clamp((now - last) / 1000, 0.001, 0.05) : 1 / 60;
      const rawDt = last ? Math.min((now - last) / 1000, 0.25) : 1 / 60;
      last = now;
      if (!still()) {
        time += dt * s.speed * 0.5;
        glyphTime += dt * Math.max(s.speed, 0.15);
      }
      if (introClock < 1) introClock = Math.min(1, introClock + dt / INTRO_SECONDS);
      if (morph && !morph.done) {
        morph.elapsed += rawDt; // wall clock (not the 50ms-clamped dt): the morph keeps its length on a slow GPU
        morph.t = Math.min(1, Math.max(0, (morph.elapsed - morph.delay) / morph.dur));
        if (morph.t >= 1) {
          morph.done = true;
          morph.resolve();
        }
      }
      grainClock += dt;
      if (!still() && grainClock > 1 / 24) {
        grainClock = 0;
        frameSeed = (frameSeed + 1) % 97;
      }
      updateInput(dt);
      draw();
      container.dataset.ready = '1'; // first frame is on screen (tests wait for it: shader compile can take seconds without a GPU)
      const busy = !still() || introClock < 1 || clicks.length > 0 || trail.length > 0 || (morph && !morph.done);
      if (busy) raf = requestAnimationFrame(frame);
      else last = 0;
    };

    function wake() {
      if (!raf && !disposed && visible && !document.hidden) raf = requestAnimationFrame(frame);
    }

    const locate = event => {
      const rect = container.getBoundingClientRect();
      const x = (event.clientX - rect.left) / Math.max(1, rect.width);
      const y = 1 - (event.clientY - rect.top) / Math.max(1, rect.height);
      const aspect = rect.width / Math.max(1, rect.height);
      pointer.inside = x >= 0 && x <= 1 && y >= 0 && y <= 1;
      pointer.x = (x - 0.5) * aspect;
      pointer.y = y - 0.5;
    };

    const onPointerMove = event => {
      locate(event);
      const s = settingsRef.current;
      if (!pointer.inside || !s.mouseInteraction || still()) return;
      const head = trail[0];
      const gap = head ? Math.hypot(pointer.x - head.x, pointer.y - head.y) : Infinity;
      if (gap < TRAIL_STEP) return;
      if (head && head.age < 0.1) {
        const steps = Math.min(6, Math.floor(gap / (TRAIL_STEP * 2)));
        for (let i = 1; i <= steps; i++) {
          const k = i / (steps + 1);
          trail.unshift({ x: head.x + (pointer.x - head.x) * k, y: head.y + (pointer.y - head.y) * k, age: 0 });
        }
      }
      trail.unshift({ x: pointer.x, y: pointer.y, age: 0 });
      trail.length = Math.min(trail.length, MAX_TRAIL);
      wake();
    };

    const onPointerDown = event => {
      locate(event);
      const s = settingsRef.current;
      if (!pointer.inside || !s.clickEffect || still()) return;
      clicks.unshift({ x: pointer.x, y: pointer.y, age: 0 });
      if (clicks.length > MAX_CLICKS) clicks.pop();
      wake();
    };

    const onVisibility = () => {
      last = 0;
      wake();
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
    const intersection = new IntersectionObserver(entries => {
      visible = entries.some(entry => entry.isIntersecting);
      if (visible) {
        last = 0;
        wake();
      }
    });
    intersection.observe(container);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    resize();
    wakeRef.current = wake;

    // imperative handle for <BackgroundTransition>: a programmatic wave and the shape morph (one WebGL context for both)
    if (controller) {
      controller.current = {
        /** x, y in 0..1 of the field (y from the top). speed in field heights per second, life in seconds. */
        wave: (x = 0.5, y = 1, opts = {}) => {
          if (still()) return;
          const aspect = Math.max(1, view.width) / Math.max(1, view.height);
          clicks.unshift({ x: (x - 0.5) * aspect, y: 0.5 - y, age: 0, speed: opts.speed, life: opts.life, soft: opts.soft });
          if (clicks.length > MAX_CLICKS) clicks.pop();
          wake();
        },
        /** Blend the field from the current shape to `to` over `seconds` (after `delay`). Resolves when it has arrived; set the `shape` prop to `to` then. */
        morphTo: (to, seconds = 1.5, delay = 0) =>
          new Promise(resolve => {
            const target = SHAPES[to] ?? 0;
            if (still() || target === settingsRef.current.shape) {
              morph = null;
              resolve();
              return;
            }
            if (morph) morph.resolve();
            morph = { to: target, dur: Math.max(0.01, seconds), delay, elapsed: 0, t: 0, done: false, resolve };
            wake();
          })
      };
    }

    const dispose = () => {
      if (disposed) return;
      disposed = true;
      mq?.removeEventListener?.('change', onMotion);
      cancelAnimationFrame(raf);
      wakeRef.current = null;
      if (controller) controller.current = null;
      resizeObserver.disconnect();
      intersection.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('visibilitychange', onVisibility);
      [fieldTarget, haloA, haloB].forEach(target => {
        target.textures.forEach(texture => gl.deleteTexture(texture));
        gl.deleteFramebuffer(target.framebuffer);
      });
      if (atlas) gl.deleteTexture(atlas.texture);
      if (imgTex) gl.deleteTexture(imgTex);
      gl.deleteTexture(blank);
      gl.deleteVertexArray(vao);
      if (canvas.isConnected) {
        release();
      } else {
        programs.forEach(item => gl.deleteProgram(item.program));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
      }
    };

    return dispose;
  }, []);

  useEffect(() => {
    wakeRef.current?.();
  });

  return (
    <div
      ref={containerRef}
      className={className || undefined}
      style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden', ...style }}
      {...rest}
    >
      <canvas ref={canvasRef} aria-hidden="true" style={{ position: 'absolute', inset: 0, display: 'block', width: '100%', height: '100%' }} />
    </div>
  );
};

export { GradientASCIIImpl as GradientASCII };
