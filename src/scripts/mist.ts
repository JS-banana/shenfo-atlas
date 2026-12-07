import type { NormalizedGap } from "../lib/scroll-layout";

export interface MistController {
  update(parallaxPx: number, gaps: readonly NormalizedGap[]): void;
  resize(): void;
  destroy(): void;
}

const VERTEX_SHADER_SOURCE = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

// 4-octave fbm 流动薄雾：纸色 #F4ECDE 与暖灰 #CDBEA8 之间，最深处只比纸色深约 10%，
// 段间空白用高斯形加浓，底部 15% 高度叠一层贴地薄雾。
const FRAGMENT_SHADER_SOURCE = `
precision mediump float;

varying vec2 v_uv;

uniform vec2 u_resolution;
uniform float u_time;
uniform float u_parallax;
uniform vec2 u_gapCenters;
uniform vec2 u_gapWidths;
uniform float u_gapCount;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float value = 0.0;
  float amp = 0.5;
  mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    value += amp * valueNoise(p);
    p = rot * p * 2.03 + vec2(17.1, 31.7);
    amp *= 0.5;
  }
  return value;
}

void main() {
  vec2 uv = v_uv;
  float aspect = u_resolution.x / max(u_resolution.y, 1.0);

  // 约 40 秒一个缓慢漂移周期
  float cycle = u_time / 40.0;
  float driftX = cycle * 1.15;
  float driftY = sin(cycle * 6.2831853) * 0.14;

  // 视差坐标系（横向位移为长卷位移的 0.35 倍）
  vec2 p = vec2((uv.x + u_parallax) * aspect * 1.35 + driftX, uv.y * 1.65 + driftY);
  float n1 = fbm(p);
  float n2 = fbm(p * 1.45 - vec2(driftX * 0.65, -driftY * 0.8) + vec2(3.7, 1.9));
  float mistPattern = smoothstep(0.28, 0.82, n1 * 0.65 + n2 * 0.35);

  // 全局极淡游雾（压在中下部，上方留给题头与呼吸）
  float verticalSoft = smoothstep(0.96, 0.25, uv.y);
  float ambient = mistPattern * 0.14 * verticalSoft;

  // 底部 15% 高度贴地薄雾（最底 3% 羽化回纸色，避免与下一区块交界露硬边）
  float groundBand = smoothstep(0.0, 0.035, uv.y) * (1.0 - smoothstep(0.035, 0.175, uv.y));
  float groundMist = groundBand * (0.16 + 0.18 * mistPattern);

  // 段与段之间空白处高斯加浓
  float gapMist = 0.0;
  if (u_gapCount > 0.5) {
    float s0 = max(u_gapWidths.x * 1.1, 0.08);
    float d0 = (uv.x - u_gapCenters.x) / s0;
    gapMist += exp(-0.5 * d0 * d0);
  }
  if (u_gapCount > 1.5) {
    float s1 = max(u_gapWidths.y * 1.1, 0.08);
    float d1 = (uv.x - u_gapCenters.y) / s1;
    gapMist += exp(-0.5 * d1 * d1);
  }
  float gapEnvelope = clamp(gapMist, 0.0, 1.0) * smoothstep(0.96, 0.22, uv.y) * smoothstep(0.0, 0.04, uv.y);
  float dividerMist = gapEnvelope * (0.20 + 0.24 * mistPattern);

  // 限制最大混入量，使最深处比纸色加深约 8%–10%，保持"第一眼先见人像"
  float density = clamp(ambient + groundMist + dividerMist, 0.0, 0.42);

  vec3 paper = vec3(0.9569, 0.9255, 0.8706); // #F4ECDE
  vec3 warmGrey = vec3(0.8039, 0.7451, 0.6588); // #CDBEA8
  vec3 color = mix(paper, warmGrey, density);

  gl_FragColor = vec4(color, 1.0);
}
`;

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string,
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(gl: WebGLRenderingContext): WebGLProgram | null {
  const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SOURCE);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SOURCE);
  if (!vs || !fs) {
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    return null;
  }
  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return null;
  }
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  return program;
}

export function initMist(
  canvas: HTMLCanvasElement,
  fallback: HTMLElement | null,
  stage: HTMLElement,
): MistController {
  const showFallback = () => {
    canvas.hidden = true;
    if (fallback) fallback.hidden = false;
  };

  const gl = canvas.getContext("webgl", {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    preserveDrawingBuffer: false,
    powerPreference: "low-power",
  });

  if (!gl) {
    showFallback();
    return { update() {}, resize() {}, destroy() {} };
  }

  const program = createProgram(gl);
  if (!program) {
    showFallback();
    return { update() {}, resize() {}, destroy() {} };
  }

  // WebGL 可用时隐藏 CSS 降级雾
  canvas.hidden = false;
  if (fallback) fallback.hidden = true;

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  );

  const posLoc = gl.getAttribLocation(program, "a_pos");
  const uResolution = gl.getUniformLocation(program, "u_resolution");
  const uTime = gl.getUniformLocation(program, "u_time");
  const uParallax = gl.getUniformLocation(program, "u_parallax");
  const uGapCenters = gl.getUniformLocation(program, "u_gapCenters");
  const uGapWidths = gl.getUniformLocation(program, "u_gapWidths");
  const uGapCount = gl.getUniformLocation(program, "u_gapCount");

  // 画布只运行这一个着色器程序，初始化时绑定一次即可。
  // biome-ignore lint/correctness/useHookAtTopLevel: WebGLRenderingContext.useProgram 不是 React Hook
  gl.useProgram(program);
  gl.enableVertexAttribArray(posLoc);
  gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

  const reduceMotionQuery = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  );

  let rafId = 0;
  let inViewport = true;
  let destroyed = false;
  let startTime = performance.now();
  let parallaxNorm = 0;
  let gapCenters: [number, number] = [-10, -10];
  let gapWidths: [number, number] = [0.1, 0.1];
  let gapCount = 0;
  let stageWidth = Math.max(stage.clientWidth, 1);

  const resize = () => {
    if (destroyed) return;
    if (canvas.clientWidth === 0) {
      stopLoop();
      return;
    }
    const rect = stage.getBoundingClientRect();
    stageWidth = Math.max(rect.width, 1);
    const height = Math.max(rect.height, 1);
    // 以 0.5 倍设备像素比渲染，降低片元着色器开销
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const renderScale = dpr * 0.5;
    const w = Math.max(1, Math.round(stageWidth * renderScale));
    const h = Math.max(1, Math.round(height * renderScale));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
    syncLoop();
  };

  const drawFrame = (elapsedSeconds: number) => {
    if (destroyed || canvas.width === 0 || canvas.height === 0) return;

    gl.uniform2f(uResolution, canvas.width, canvas.height);
    gl.uniform1f(uTime, elapsedSeconds);
    gl.uniform1f(uParallax, parallaxNorm);
    gl.uniform2f(uGapCenters, gapCenters[0], gapCenters[1]);
    gl.uniform2f(uGapWidths, gapWidths[0], gapWidths[1]);
    gl.uniform1f(uGapCount, gapCount);

    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const stopLoop = () => {
    if (rafId !== 0) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  };

  const tick = (now: number) => {
    rafId = 0;
    if (
      destroyed ||
      !inViewport ||
      document.hidden ||
      reduceMotionQuery.matches
    ) {
      return;
    }
    drawFrame((now - startTime) * 0.001);
    rafId = requestAnimationFrame(tick);
  };

  const syncLoop = () => {
    if (destroyed) return;
    if (canvas.clientWidth === 0) {
      stopLoop();
      return;
    }
    if (reduceMotionQuery.matches) {
      stopLoop();
      drawFrame(0);
      return;
    }
    if (inViewport && !document.hidden) {
      if (rafId === 0) {
        rafId = requestAnimationFrame(tick);
      }
    } else {
      stopLoop();
    }
  };

  const observer =
    "IntersectionObserver" in window
      ? new IntersectionObserver(
          (entries) => {
            inViewport = entries.some((entry) => entry.isIntersecting);
            syncLoop();
          },
          { threshold: 0 },
        )
      : null;
  observer?.observe(stage);

  const onVisibility = () => syncLoop();
  document.addEventListener("visibilitychange", onVisibility);

  const onMotionChange = () => {
    startTime = performance.now();
    syncLoop();
  };
  reduceMotionQuery.addEventListener("change", onMotionChange);

  const onContextLost = () => {
    destroy();
    showFallback();
  };

  const destroy = () => {
    if (destroyed) return;
    destroyed = true;
    stopLoop();
    observer?.disconnect();
    document.removeEventListener("visibilitychange", onVisibility);
    reduceMotionQuery.removeEventListener("change", onMotionChange);
    canvas.removeEventListener("webglcontextlost", onContextLost);
    if (buffer) gl.deleteBuffer(buffer);
    gl.deleteProgram(program);
  };
  canvas.addEventListener("webglcontextlost", onContextLost);

  resize();
  // 首帧立即绘制，避免等待第一次 rAF
  if (!reduceMotionQuery.matches && canvas.clientWidth > 0) drawFrame(0);

  return {
    update(parallaxPx: number, gaps: readonly NormalizedGap[]) {
      if (destroyed) return;
      parallaxNorm = parallaxPx / Math.max(stageWidth, 1);
      gapCount = Math.min(gaps.length, 2);
      gapCenters = [gaps[0]?.center ?? -10, gaps[1]?.center ?? -10];
      gapWidths = [gaps[0]?.width ?? 0.1, gaps[1]?.width ?? 0.1];
      if (reduceMotionQuery.matches && canvas.clientWidth > 0) {
        drawFrame(0);
      }
    },
    resize,
    destroy,
  };
}
