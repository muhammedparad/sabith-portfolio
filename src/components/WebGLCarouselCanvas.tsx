import { useEffect, useRef } from 'react';
import type { PortfolioCategory } from '../data/portfolio';

interface WebGLCarouselCanvasProps {
  categories: PortfolioCategory[];
  activeIndex: number;
  isVertical: boolean;
  onChangeIndex: (nextIndex: number) => void;
  onSelectActive: () => void;
}

function wrapDelta(index: number, current: number, total: number): number {
  let d = index - current;
  while (d > total / 2) d -= total;
  while (d < -total / 2) d += total;
  return d;
}

function mod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function renderCategoryCardCanvas(
  category: PortfolioCategory,
  index: number,
  loadedImg?: HTMLImageElement
): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 768;
  const ctx = c.getContext('2d');
  if (!ctx) return c;

  if (loadedImg && loadedImg.complete && loadedImg.naturalWidth > 0) {
    const iw = loadedImg.naturalWidth;
    const ih = loadedImg.naturalHeight;
    const scale = Math.max(c.width / iw, c.height / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    ctx.drawImage(loadedImg, (c.width - dw) / 2, (c.height - dh) / 2, dw, dh);
    return c;
  }

  ctx.fillStyle = category.surfaceColor;
  ctx.fillRect(0, 0, c.width, c.height);

  // Subtle grid lines
  ctx.strokeStyle =
    category.surfaceColor === '#111318' || category.surfaceColor === '#161B26'
      ? 'rgba(245, 240, 230, 0.08)'
      : 'rgba(24, 19, 17, 0.08)';
  ctx.lineWidth = 2;
  for (let gx = 128; gx < c.width; gx += 128) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, c.height);
    ctx.stroke();
  }
  for (let gy = 128; gy < c.height; gy += 128) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(c.width, gy);
    ctx.stroke();
  }

  // Top bar
  ctx.fillStyle = category.textColor;
  ctx.globalAlpha = 0.72;
  ctx.font = '500 22px "JetBrains Mono", monospace';
  ctx.fillText(category.subtitle, 64, 78);

  ctx.textAlign = 'right';
  ctx.fillText(`0${index + 1} / ${category.year}`, c.width - 64, 78);
  ctx.textAlign = 'left';
  ctx.globalAlpha = 1;

  // Accent graphic block
  ctx.fillStyle = category.accentColor;
  drawRoundedRectPath(ctx, 64, 130, c.width - 128, 340, 28);
  ctx.fill();

  // Geometric visual inside accent block
  ctx.fillStyle = category.surfaceColor;
  ctx.globalAlpha = 0.22;
  ctx.beginPath();
  ctx.arc(c.width - 210, 300, 120, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Giant category name inside accent block
  ctx.fillStyle =
    category.accentColor === '#D9F24D' ? '#181311' : '#F5F0E6';
  const titleText = category.name.toUpperCase();
  const titleFontSize = titleText.length > 10 ? 104 : 144;
  ctx.font = `700 ${titleFontSize}px "League Gothic", "Arial Narrow", sans-serif`;
  ctx.fillText(titleText, 104, 340);

  // Description below
  ctx.fillStyle = category.textColor;
  ctx.font = '500 28px "Inter Tight", sans-serif';
  const words = category.description.split(' ');
  let line = '';
  let y = 545;
  const maxWidth = c.width - 128;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth) {
      ctx.fillText(line, 64, y);
      line = word;
      y += 42;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, 64, y);

  // Bottom pill badge showing work count & action
  ctx.fillStyle = category.textColor;
  ctx.globalAlpha = 0.14;
  drawRoundedRectPath(ctx, 64, 650, 260, 48, 24);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = category.textColor;
  ctx.font = '500 20px "JetBrains Mono", monospace';
  ctx.fillText(`0${category.works.length} WORKS · VIEW →`, 92, 681);

  const swatches = [category.accentColor, category.textColor, '#00AEEF', '#EC008C'];
  swatches.forEach((swatch, sIdx) => {
    ctx.fillStyle = swatch;
    ctx.beginPath();
    ctx.arc(c.width - 150 + sIdx * 28, 674, 9, 0, Math.PI * 2);
    ctx.fill();
  });

  return c;
}

const VERTEX_SHADER = `#version 300 es
precision highp float;

in vec2 a_pos;
in vec2 a_uv;

uniform float u_aspect;
uniform float u_cardAspect;
uniform float u_offset;
uniform float u_vertical;
uniform float u_scale;
uniform float u_curve;

out vec2 v_uv;
out float v_depth;

void main() {
  v_uv = a_uv;

  float w = u_scale;
  float h = u_scale / u_cardAspect * u_aspect;

  vec2 local = a_pos * vec2(w, h);

  float spacing = u_vertical > 0.5 ? h * 1.14 : w * 1.12;
  vec2 pos = local;
  if (u_vertical > 0.5) {
    pos.y -= u_offset * spacing;
  } else {
    pos.x += u_offset * spacing;
  }

  float axisCoord = u_vertical > 0.5 ? pos.y : pos.x;
  float z = -abs(axisCoord) * u_curve - (axisCoord * axisCoord) * (u_curve * 0.65);

  float persp = 1.0 / (1.0 - z * 0.45);
  pos *= persp;

  v_depth = clamp(abs(u_offset), 0.0, 2.0);
  gl_Position = vec4(pos, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `#version 300 es
precision highp float;

in vec2 v_uv;
in float v_depth;

uniform sampler2D u_tex;
uniform float u_aberration;
uniform float u_dim;

out vec4 outColor;

float roundedBoxSDF(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
}

void main() {
  vec2 p = v_uv - 0.5;
  float dist = roundedBoxSDF(p, vec2(0.495, 0.495), 0.038);
  float alpha = 1.0 - smoothstep(-0.004, 0.004, dist);
  if (alpha <= 0.01) discard;

  float shift = u_aberration * (0.003 + 0.011 * min(v_depth, 1.2));
  vec2 dir = normalize(p + vec2(0.0001));

  float r = texture(u_tex, clamp(v_uv + dir * shift, 0.0, 1.0)).r;
  float g = texture(u_tex, v_uv).g;
  float b = texture(u_tex, clamp(v_uv - dir * shift, 0.0, 1.0)).b;

  vec3 col = vec3(r, g, b);
  col *= mix(1.0, 0.55, clamp(v_depth * u_dim, 0.0, 1.0));

  outColor = vec4(col, alpha);
}
`;

function compileShader(
  gl: WebGL2RenderingContext,
  type: number,
  source: string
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

export function WebGLCarouselCanvas({
  categories,
  activeIndex,
  isVertical,
  onChangeIndex,
  onSelectActive,
}: WebGLCarouselCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({
    target: activeIndex,
    current: activeIndex,
    velocity: 0,
    dragOffset: 0,
    isDragging: false,
    startCoord: 0,
    startX: 0,
    startY: 0,
    movedPx: 0,
    isVertical,
    total: categories.length,
  });

  useEffect(() => {
    const s = stateRef.current;
    s.isVertical = isVertical;
    s.total = categories.length;

    const diff = wrapDelta(
      activeIndex,
      mod(s.target, categories.length),
      categories.length
    );
    s.target += diff;
  }, [activeIndex, isVertical, categories.length]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl2', {
      alpha: true,
      antialias: true,
      premultipliedAlpha: false,
    });

    if (!gl) return;

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;

    const cols = 18;
    const rows = 14;
    const vertices: number[] = [];
    const indices: number[] = [];

    for (let r = 0; r <= rows; r++) {
      const v = r / rows;
      const y = 0.5 - v;
      for (let c = 0; c <= cols; c++) {
        const u = c / cols;
        const x = u - 0.5;
        vertices.push(x, y, u, v);
      }
    }

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const i0 = r * (cols + 1) + c;
        const i1 = i0 + 1;
        const i2 = i0 + (cols + 1);
        const i3 = i2 + 1;
        indices.push(i0, i2, i1, i1, i2, i3);
      }
    }

    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);

    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);

    const ebo = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ebo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);

    const posLoc = gl.getAttribLocation(program, 'a_pos');
    const uvLoc = gl.getAttribLocation(program, 'a_uv');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 16, 0);
    gl.enableVertexAttribArray(uvLoc);
    gl.vertexAttribPointer(uvLoc, 2, gl.FLOAT, false, 16, 8);

    const textures: WebGLTexture[] = categories.map((category, idx) => {
      const tex = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

      const cardCanvas = renderCategoryCardCanvas(category, idx);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cardCanvas);

      if (category.image) {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          const updated = renderCategoryCardCanvas(category, idx, img);
          gl.bindTexture(gl.TEXTURE_2D, tex);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, updated);
        };
        img.src = category.image;
      }

      return tex;
    });

    const uAspect = gl.getUniformLocation(program, 'u_aspect');
    const uCardAspect = gl.getUniformLocation(program, 'u_cardAspect');
    const uOffset = gl.getUniformLocation(program, 'u_offset');
    const uVertical = gl.getUniformLocation(program, 'u_vertical');
    const uScale = gl.getUniformLocation(program, 'u_scale');
    const uCurve = gl.getUniformLocation(program, 'u_curve');
    const uAberration = gl.getUniformLocation(program, 'u_aberration');
    const uDim = gl.getUniformLocation(program, 'u_dim');

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, canvas.clientWidth);
      const h = Math.max(1, canvas.clientHeight);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    let rafId = 0;
    let lastTime = performance.now();
    let isVisible = true;

    const render = (now: number) => {
      rafId = 0;
      if (!isVisible || document.hidden) return;
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const s = stateRef.current;
      const desired = s.target + s.dragOffset;
      const prev = s.current;
      const ease = 1 - Math.exp(-9.5 * dt);
      s.current += (desired - s.current) * ease;
      s.velocity = (s.current - prev) / Math.max(dt, 0.001);

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.useProgram(program);
      gl.bindVertexArray(vao);

      const aspect = canvas.width / Math.max(1, canvas.height);
      const vertical = s.isVertical;
      const cardAspect = 4 / 3;
      const breath = Math.sin(now * 0.0015) * 0.012;
      const scale =
        (vertical
          ? 1.52
          : Math.min(1.05, (1.72 * cardAspect) / Math.max(aspect, 0.8))) +
        breath;
      const aberration = 1.0 + Math.min(2.6, Math.abs(s.velocity) * 0.42);

      gl.uniform1f(uAspect, aspect);
      gl.uniform1f(uCardAspect, cardAspect);
      gl.uniform1f(uVertical, vertical ? 1.0 : 0.0);
      gl.uniform1f(uScale, scale);
      gl.uniform1f(uCurve, vertical ? 0.24 : 0.28);
      gl.uniform1f(uAberration, aberration);
      gl.uniform1f(uDim, 0.42);

      const order = categories.map((_, i) => ({
        i,
        delta: wrapDelta(i, mod(s.current, categories.length), categories.length),
      }));
      order.sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta));

      for (const item of order) {
        if (Math.abs(item.delta) > 1.9) continue;
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, textures[item.i]);
        gl.uniform1f(uOffset, item.delta);
        gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
      }

      if (isVisible && !document.hidden) {
        rafId = requestAnimationFrame(render);
      }
    };

    const schedule = () => {
      if (!rafId && isVisible && !document.hidden) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(render);
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) schedule();
      },
      { threshold: 0.01 }
    );
    io.observe(canvas);

    const onVisibility = () => {
      if (!document.hidden && isVisible) schedule();
    };
    document.addEventListener('visibilitychange', onVisibility);

    schedule();

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      ro.disconnect();
      textures.forEach((t) => gl.deleteTexture(t));
      gl.deleteBuffer(vbo);
      gl.deleteBuffer(ebo);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [categories]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const s = stateRef.current;
    s.isDragging = true;
    s.startCoord = s.isVertical ? e.clientY : e.clientX;
    s.startX = e.clientX;
    s.startY = e.clientY;
    s.movedPx = 0;
    s.dragOffset = 0;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const s = stateRef.current;
    if (!s.isDragging) return;
    s.movedPx = Math.max(
      s.movedPx,
      Math.hypot(e.clientX - s.startX, e.clientY - s.startY)
    );
    const coord = s.isVertical ? e.clientY : e.clientX;
    const diff = coord - s.startCoord;
    const size = s.isVertical
      ? e.currentTarget.clientHeight || 500
      : e.currentTarget.clientWidth || 500;
    s.dragOffset = s.isVertical ? (diff / size) * 2.2 : (-diff / size) * 2.2;
  };

  const handlePointerUp = () => {
    const s = stateRef.current;
    if (!s.isDragging) return;
    s.isDragging = false;
    const step = Math.round(s.dragOffset);
    const wasClick = s.movedPx < 14 && step === 0;
    s.dragOffset = 0;

    if (wasClick) {
      onSelectActive();
      return;
    }

    if (step !== 0) {
      const next = mod(activeIndex + step, categories.length);
      onChangeIndex(next);
    }
  };

  return (
    <canvas
      ref={canvasRef}
      className="mdl-wc-canvas"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      aria-label={`${categories[activeIndex]?.name} — click to view all works`}
    />
  );
}
