import { useEffect, useRef, useState } from "react";

const DEFAULT_CONFIG = {
  TEXTURE_DOWNSAMPLE: 1,
  DENSITY_DISSIPATION: 0.988,
  VELOCITY_DISSIPATION: 0.972,
  PRESSURE_DISSIPATION: 0.84,
  PRESSURE_ITERATIONS: 18,
  CURL: 24,
  SPLAT_RADIUS: 0.0022,
  TIME_SCALE: 0.78, // < 1.0 = subtle slow-down
  POINTER_FORCE: 7.5,
};

const DARK_COLORS = [
  [0.95, 0.35, 1.15], // violet-magenta
  [0.35, 0.85, 1.35], // cyan-blue
  [1.25, 0.65, 0.35], // warm amber
  [0.45, 1.25, 0.85], // mint-teal
];

const LIGHT_COLORS = [
  [0.92, 0.34, 1.28], // luminous orchid-magenta
  [0.14, 0.86, 1.32], // vibrant aqua-cyan
  [1.32, 0.44, 0.68], // coral-rose
  [0.48, 0.42, 1.36], // iris-periwinkle
  [0.22, 1.08, 0.84], // seafoam-mint
];

function readThemeMode() {
  if (typeof document === "undefined") return "dark";
  const root = document.documentElement;
  const attr = root.getAttribute("data-theme");
  if (attr === "light" || attr === "dark") return attr;
  if (root.classList.contains("dark")) return "dark";
  if (root.classList.contains("light")) return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

export default function FluidSmokeCursor({ config: userConfig = {} }) {
  const canvasRef = useRef(null);
  const configRef = useRef({ ...DEFAULT_CONFIG, ...userConfig });
  configRef.current = { ...DEFAULT_CONFIG, ...userConfig };

  const [themeMode, setThemeMode] = useState(readThemeMode);
  const themeRef = useRef(themeMode);
  themeRef.current = themeMode;

  useEffect(() => {
    const updateTheme = () => setThemeMode(readThemeMode());
    updateTheme();

    const observer = new MutationObserver(updateTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme", "class"],
    });

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    media.addEventListener("change", updateTheme);

    return () => {
      observer.disconnect();
      media.removeEventListener("change", updateTheme);
    };
  }, []);

  useEffect(() => {
    const isTouch = window.matchMedia("(pointer: coarse)").matches;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (isTouch || reducedMotion) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const params = {
      alpha: false,
      depth: false,
      stencil: false,
      antialias: false,
    };

    let gl = canvas.getContext("webgl2", params);
    const isWebGL2 = Boolean(gl);
    if (!isWebGL2) {
      gl =
        canvas.getContext("webgl", params) ||
        canvas.getContext("experimental-webgl", params);
    }
    if (!gl) return;

    const halfFloat = gl.getExtension("OES_texture_half_float");
    let supportLinearFloat = gl.getExtension("OES_texture_half_float_linear");
    if (isWebGL2) {
      gl.getExtension("EXT_color_buffer_float");
      supportLinearFloat = gl.getExtension("OES_texture_float_linear");
    }

    const internalFormat = isWebGL2 ? gl.RGBA16F : gl.RGBA;
    const internalFormatRG = isWebGL2 ? gl.RG16F : gl.RGBA;
    const formatRG = isWebGL2 ? gl.RG : gl.RGBA;
    const texType = isWebGL2
      ? gl.HALF_FLOAT
      : halfFloat
        ? halfFloat.HALF_FLOAT_OES
        : gl.UNSIGNED_BYTE;

    gl.clearColor(0, 0, 0, 1);

    function compileShader(type, source) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    }

    class GLProgram {
      constructor(vertexShader, fragmentShader) {
        this.uniforms = {};
        this.program = gl.createProgram();
        gl.attachShader(this.program, vertexShader);
        gl.attachShader(this.program, fragmentShader);
        gl.linkProgram(this.program);
        const count = gl.getProgramParameter(this.program, gl.ACTIVE_UNIFORMS);
        for (let i = 0; i < count; i++) {
          const info = gl.getActiveUniform(this.program, i);
          if (info) {
            this.uniforms[info.name] = gl.getUniformLocation(
              this.program,
              info.name,
            );
          }
        }
      }
      bind() {
        gl.useProgram(this.program);
      }
    }

    const baseVertexShader = compileShader(
      gl.VERTEX_SHADER,
      `precision highp float; precision mediump sampler2D;
       attribute vec2 aPosition;
       varying vec2 vUv; varying vec2 vL; varying vec2 vR; varying vec2 vT; varying vec2 vB;
       uniform vec2 texelSize;
       void main () {
         vUv = aPosition * 0.5 + 0.5;
         vL = vUv - vec2(texelSize.x, 0.0);
         vR = vUv + vec2(texelSize.x, 0.0);
         vT = vUv + vec2(0.0, texelSize.y);
         vB = vUv - vec2(0.0, texelSize.y);
         gl_Position = vec4(aPosition, 0.0, 1.0);
       }`,
    );

    const clearShader = compileShader(
      gl.FRAGMENT_SHADER,
      `precision highp float; precision mediump sampler2D;
       varying vec2 vUv; uniform sampler2D uTexture; uniform float value;
       void main () { gl_FragColor = value * texture2D(uTexture, vUv); }`,
    );

    const displayShader = compileShader(
      gl.FRAGMENT_SHADER,
      `precision highp float; precision mediump sampler2D;
       varying vec2 vUv; uniform sampler2D uTexture; uniform float uLightMode;
       void main () {
         vec3 c = texture2D(uTexture, vUv).rgb;
         float amt = clamp(max(c.r, max(c.g, c.b)), 0.0, 1.0);
         vec3 darkOut = c;

         vec3 norm = c / (max(amt, 0.0001));
         vec3 pigment = mix(vec3(0.45), clamp(norm, 0.0, 1.0), 0.72);
         float ink = pow(amt, 0.78) * 0.62;
         vec3 lightOut = mix(vec3(1.0), clamp(vec3(1.0) - pigment * ink, 0.18, 1.0), clamp(amt * 1.15, 0.0, 1.0));

         gl_FragColor = vec4(mix(darkOut, lightOut, uLightMode), 1.0);
       }`,
    );

    const splatShader = compileShader(
      gl.FRAGMENT_SHADER,
      `precision highp float; precision mediump sampler2D;
       varying vec2 vUv; uniform sampler2D uTarget; uniform float aspectRatio;
       uniform vec3 color; uniform vec2 point; uniform float radius;
       void main () {
         vec2 p = vUv - point.xy;
         p.x *= aspectRatio;
         vec3 splat = exp(-dot(p, p) / radius) * color;
         vec3 base = texture2D(uTarget, vUv).xyz;
         gl_FragColor = vec4(base + splat, 1.0);
       }`,
    );

    const advectionManualShader = compileShader(
      gl.FRAGMENT_SHADER,
      `precision highp float; precision mediump sampler2D;
       varying vec2 vUv; uniform sampler2D uVelocity; uniform sampler2D uSource;
       uniform vec2 texelSize; uniform float dt; uniform float dissipation;
       vec4 bilerp (in sampler2D sam, in vec2 p) {
         vec4 st;
         st.xy = floor(p - 0.5) + 0.5;
         st.zw = st.xy + 1.0;
         vec4 uv = st * texelSize.xyxy;
         vec4 a = texture2D(sam, uv.xy);
         vec4 b = texture2D(sam, uv.zy);
         vec4 c = texture2D(sam, uv.xw);
         vec4 d = texture2D(sam, uv.zw);
         vec2 f = p - st.xy;
         return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
       }
       void main () {
         vec2 coord = gl_FragCoord.xy - dt * texture2D(uVelocity, vUv).xy;
         gl_FragColor = dissipation * bilerp(uSource, coord);
         gl_FragColor.a = 1.0;
       }`,
    );

    const advectionShader = compileShader(
      gl.FRAGMENT_SHADER,
      `precision highp float; precision mediump sampler2D;
       varying vec2 vUv; uniform sampler2D uVelocity; uniform sampler2D uSource;
       uniform vec2 texelSize; uniform float dt; uniform float dissipation;
       void main () {
         vec2 coord = vUv - dt * texture2D(uVelocity, vUv).xy * texelSize;
         gl_FragColor = dissipation * texture2D(uSource, coord);
       }`,
    );

    const divergenceShader = compileShader(
      gl.FRAGMENT_SHADER,
      `precision highp float; precision mediump sampler2D;
       varying vec2 vUv; varying vec2 vL; varying vec2 vR; varying vec2 vT; varying vec2 vB;
       uniform sampler2D uVelocity;
       vec2 sampleVelocity (in vec2 uv) {
         vec2 m = vec2(1.0, 1.0);
         if (uv.x < 0.0) { uv.x = 0.0; m.x = -1.0; }
         if (uv.x > 1.0) { uv.x = 1.0; m.x = -1.0; }
         if (uv.y < 0.0) { uv.y = 0.0; m.y = -1.0; }
         if (uv.y > 1.0) { uv.y = 1.0; m.y = -1.0; }
         return m * texture2D(uVelocity, uv).xy;
       }
       void main () {
         float L = sampleVelocity(vL).x;
         float R = sampleVelocity(vR).x;
         float T = sampleVelocity(vT).y;
         float B = sampleVelocity(vB).y;
         gl_FragColor = vec4(0.5 * (R - L + T - B), 0.0, 0.0, 1.0);
       }`,
    );

    const curlShader = compileShader(
      gl.FRAGMENT_SHADER,
      `precision highp float; precision mediump sampler2D;
       varying vec2 vUv; varying vec2 vL; varying vec2 vR; varying vec2 vT; varying vec2 vB;
       uniform sampler2D uVelocity;
       void main () {
         float L = texture2D(uVelocity, vL).y;
         float R = texture2D(uVelocity, vR).y;
         float T = texture2D(uVelocity, vT).x;
         float B = texture2D(uVelocity, vB).x;
         gl_FragColor = vec4(R - L - T + B, 0.0, 0.0, 1.0);
       }`,
    );

    const vorticityShader = compileShader(
      gl.FRAGMENT_SHADER,
      `precision highp float; precision mediump sampler2D;
       varying vec2 vUv; varying vec2 vL; varying vec2 vR; varying vec2 vT; varying vec2 vB;
       uniform sampler2D uVelocity; uniform sampler2D uCurl; uniform float curl; uniform float dt;
       void main () {
         float L = texture2D(uCurl, vL).y;
         float R = texture2D(uCurl, vR).y;
         float T = texture2D(uCurl, vT).x;
         float B = texture2D(uCurl, vB).x;
         float C = texture2D(uCurl, vUv).x;
         vec2 force = vec2(abs(T) - abs(B), abs(R) - abs(L));
         force *= 1.0 / length(force + 0.00001) * curl * C;
         vec2 vel = texture2D(uVelocity, vUv).xy;
         gl_FragColor = vec4(vel + force * dt, 0.0, 1.0);
       }`,
    );

    const pressureShader = compileShader(
      gl.FRAGMENT_SHADER,
      `precision highp float; precision mediump sampler2D;
       varying vec2 vUv; varying vec2 vL; varying vec2 vR; varying vec2 vT; varying vec2 vB;
       uniform sampler2D uPressure; uniform sampler2D uDivergence;
       vec2 boundary (in vec2 uv) { return min(max(uv, 0.0), 1.0); }
       void main () {
         float L = texture2D(uPressure, boundary(vL)).x;
         float R = texture2D(uPressure, boundary(vR)).x;
         float T = texture2D(uPressure, boundary(vT)).x;
         float B = texture2D(uPressure, boundary(vB)).x;
         float div = texture2D(uDivergence, vUv).x;
         gl_FragColor = vec4((L + R + B + T - div) * 0.25, 0.0, 0.0, 1.0);
       }`,
    );

    const gradientSubtractShader = compileShader(
      gl.FRAGMENT_SHADER,
      `precision highp float; precision mediump sampler2D;
       varying vec2 vUv; varying vec2 vL; varying vec2 vR; varying vec2 vT; varying vec2 vB;
       uniform sampler2D uPressure; uniform sampler2D uVelocity;
       vec2 boundary (in vec2 uv) { return min(max(uv, 0.0), 1.0); }
       void main () {
         float L = texture2D(uPressure, boundary(vL)).x;
         float R = texture2D(uPressure, boundary(vR)).x;
         float T = texture2D(uPressure, boundary(vT)).x;
         float B = texture2D(uPressure, boundary(vB)).x;
         vec2 vel = texture2D(uVelocity, vUv).xy - vec2(R - L, T - B);
         gl_FragColor = vec4(vel, 0.0, 1.0);
       }`,
    );

    function createFBO(texId, w, h, iFormat, format, type, param) {
      gl.activeTexture(gl.TEXTURE0 + texId);
      const texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, param);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, param);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, iFormat, w, h, 0, format, type, null);
      const fbo = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(
        gl.FRAMEBUFFER,
        gl.COLOR_ATTACHMENT0,
        gl.TEXTURE_2D,
        texture,
        0,
      );
      gl.viewport(0, 0, w, h);
      gl.clear(gl.COLOR_BUFFER_BIT);
      return [texture, fbo, texId];
    }

    function createDoubleFBO(texId, w, h, iFormat, format, type, param) {
      let fbo1 = createFBO(texId, w, h, iFormat, format, type, param);
      let fbo2 = createFBO(texId + 1, w, h, iFormat, format, type, param);
      return {
        get first() {
          return fbo1;
        },
        get second() {
          return fbo2;
        },
        swap() {
          const tmp = fbo1;
          fbo1 = fbo2;
          fbo2 = tmp;
        },
      };
    }

    let textureWidth = 0;
    let textureHeight = 0;
    let density, velocity, divergence, curl, pressure;

    function initFramebuffers() {
      const cfg = configRef.current;
      textureWidth = Math.max(
        1,
        gl.drawingBufferWidth >> cfg.TEXTURE_DOWNSAMPLE,
      );
      textureHeight = Math.max(
        1,
        gl.drawingBufferHeight >> cfg.TEXTURE_DOWNSAMPLE,
      );
      const filter = supportLinearFloat ? gl.LINEAR : gl.NEAREST;
      density = createDoubleFBO(
        0,
        textureWidth,
        textureHeight,
        internalFormat,
        gl.RGBA,
        texType,
        filter,
      );
      velocity = createDoubleFBO(
        2,
        textureWidth,
        textureHeight,
        internalFormatRG,
        formatRG,
        texType,
        filter,
      );
      divergence = createFBO(
        4,
        textureWidth,
        textureHeight,
        internalFormatRG,
        formatRG,
        texType,
        gl.NEAREST,
      );
      curl = createFBO(
        5,
        textureWidth,
        textureHeight,
        internalFormatRG,
        formatRG,
        texType,
        gl.NEAREST,
      );
      pressure = createDoubleFBO(
        6,
        textureWidth,
        textureHeight,
        internalFormatRG,
        formatRG,
        texType,
        gl.NEAREST,
      );
    }

    const clearProgram = new GLProgram(baseVertexShader, clearShader);
    const displayProgram = new GLProgram(baseVertexShader, displayShader);
    const splatProgram = new GLProgram(baseVertexShader, splatShader);
    const advectionProgram = new GLProgram(
      baseVertexShader,
      supportLinearFloat ? advectionShader : advectionManualShader,
    );
    const divergenceProgram = new GLProgram(baseVertexShader, divergenceShader);
    const curlProgram = new GLProgram(baseVertexShader, curlShader);
    const vorticityProgram = new GLProgram(baseVertexShader, vorticityShader);
    const pressureProgram = new GLProgram(baseVertexShader, pressureShader);
    const gradientSubtractProgram = new GLProgram(
      baseVertexShader,
      gradientSubtractShader,
    );

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]),
      gl.STATIC_DRAW,
    );
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(
      gl.ELEMENT_ARRAY_BUFFER,
      new Uint16Array([0, 1, 2, 0, 2, 3]),
      gl.STATIC_DRAW,
    );
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(0);

    function blit(destination) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, destination);
      gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
    }

    function resizeCanvas() {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (w && h && (canvas.width !== w || canvas.height !== h)) {
        canvas.width = w;
        canvas.height = h;
        initFramebuffers();
      }
    }

    resizeCanvas();
    if (!density) initFramebuffers();

    const pointer = {
      x: 0,
      y: 0,
      dx: 0,
      dy: 0,
      moved: false,
      hasPos: false,
      color: DARK_COLORS[0],
    };
    let moveCount = 0;
    let colorIndex = 0;

    function pickColor(isLight) {
      const palette = isLight ? LIGHT_COLORS : DARK_COLORS;
      return palette[colorIndex % palette.length];
    }

    function splat(x, y, dx, dy, color) {
      const cfg = configRef.current;
      splatProgram.bind();
      gl.uniform1i(splatProgram.uniforms.uTarget, velocity.first[2]);
      gl.uniform1f(
        splatProgram.uniforms.aspectRatio,
        canvas.width / Math.max(canvas.height, 1),
      );
      gl.uniform2f(
        splatProgram.uniforms.point,
        x / Math.max(canvas.width, 1),
        1.0 - y / Math.max(canvas.height, 1),
      );
      gl.uniform3f(splatProgram.uniforms.color, dx, -dy, 1.0);
      gl.uniform1f(splatProgram.uniforms.radius, cfg.SPLAT_RADIUS);
      blit(velocity.second[1]);
      velocity.swap();

      gl.uniform1i(splatProgram.uniforms.uTarget, density.first[2]);
      gl.uniform3f(
        splatProgram.uniforms.color,
        color[0] * 0.28,
        color[1] * 0.28,
        color[2] * 0.28,
      );
      blit(density.second[1]);
      density.swap();
    }

    const onPointerMove = (e) => {
      const force = configRef.current.POINTER_FORCE;
      moveCount++;
      if (moveCount > 24) {
        colorIndex++;
        moveCount = 0;
      }
      if (!pointer.hasPos) {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        pointer.hasPos = true;
      }
      pointer.dx = (e.clientX - pointer.x) * force;
      pointer.dy = (e.clientY - pointer.y) * force;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.color = pickColor(themeRef.current === "light");
      pointer.moved = true;
    };

    const onPointerDown = (e) => {
      colorIndex++;
      const base = pickColor(themeRef.current === "light");
      const burst = [base[0] * 1.6, base[1] * 1.6, base[2] * 1.6];
      splat(
        e.clientX,
        e.clientY,
        (Math.random() - 0.5) * 420,
        (Math.random() - 0.5) * 420,
        burst,
      );
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });

    let lastTime = Date.now();
    let rafId = 0;

    function update() {
      const cfg = configRef.current;
      const isLight = themeRef.current === "light";

      resizeCanvas();
      const now = Date.now();
      const rawDt = Math.min((now - lastTime) / 1000, 0.016);
      const dt = Math.min(rawDt * cfg.TIME_SCALE, 0.012);
      lastTime = now;

      gl.viewport(0, 0, textureWidth, textureHeight);

      advectionProgram.bind();
      gl.uniform2f(
        advectionProgram.uniforms.texelSize,
        1.0 / textureWidth,
        1.0 / textureHeight,
      );
      gl.uniform1i(advectionProgram.uniforms.uVelocity, velocity.first[2]);
      gl.uniform1i(advectionProgram.uniforms.uSource, velocity.first[2]);
      gl.uniform1f(advectionProgram.uniforms.dt, dt);
      gl.uniform1f(
        advectionProgram.uniforms.dissipation,
        cfg.VELOCITY_DISSIPATION,
      );
      blit(velocity.second[1]);
      velocity.swap();

      gl.uniform1i(advectionProgram.uniforms.uVelocity, velocity.first[2]);
      gl.uniform1i(advectionProgram.uniforms.uSource, density.first[2]);
      gl.uniform1f(
        advectionProgram.uniforms.dissipation,
        cfg.DENSITY_DISSIPATION,
      );
      blit(density.second[1]);
      density.swap();

      if (pointer.moved) {
        splat(pointer.x, pointer.y, pointer.dx, pointer.dy, pointer.color);
        pointer.moved = false;
      }

      curlProgram.bind();
      gl.uniform2f(
        curlProgram.uniforms.texelSize,
        1.0 / textureWidth,
        1.0 / textureHeight,
      );
      gl.uniform1i(curlProgram.uniforms.uVelocity, velocity.first[2]);
      blit(curl[1]);

      vorticityProgram.bind();
      gl.uniform2f(
        vorticityProgram.uniforms.texelSize,
        1.0 / textureWidth,
        1.0 / textureHeight,
      );
      gl.uniform1i(vorticityProgram.uniforms.uVelocity, velocity.first[2]);
      gl.uniform1i(vorticityProgram.uniforms.uCurl, curl[2]);
      gl.uniform1f(vorticityProgram.uniforms.curl, cfg.CURL);
      gl.uniform1f(vorticityProgram.uniforms.dt, dt);
      blit(velocity.second[1]);
      velocity.swap();

      divergenceProgram.bind();
      gl.uniform2f(
        divergenceProgram.uniforms.texelSize,
        1.0 / textureWidth,
        1.0 / textureHeight,
      );
      gl.uniform1i(divergenceProgram.uniforms.uVelocity, velocity.first[2]);
      blit(divergence[1]);

      clearProgram.bind();
      const pressureTexId = pressure.first[2];
      gl.activeTexture(gl.TEXTURE0 + pressureTexId);
      gl.bindTexture(gl.TEXTURE_2D, pressure.first[0]);
      gl.uniform1i(clearProgram.uniforms.uTexture, pressureTexId);
      gl.uniform1f(clearProgram.uniforms.value, cfg.PRESSURE_DISSIPATION);
      blit(pressure.second[1]);
      pressure.swap();

      pressureProgram.bind();
      gl.uniform2f(
        pressureProgram.uniforms.texelSize,
        1.0 / textureWidth,
        1.0 / textureHeight,
      );
      gl.uniform1i(pressureProgram.uniforms.uDivergence, divergence[2]);
      const pTexId = pressure.first[2];
      gl.activeTexture(gl.TEXTURE0 + pTexId);
      for (let i = 0; i < cfg.PRESSURE_ITERATIONS; i++) {
        gl.bindTexture(gl.TEXTURE_2D, pressure.first[0]);
        gl.uniform1i(pressureProgram.uniforms.uPressure, pTexId);
        blit(pressure.second[1]);
        pressure.swap();
      }

      gradientSubtractProgram.bind();
      gl.uniform2f(
        gradientSubtractProgram.uniforms.texelSize,
        1.0 / textureWidth,
        1.0 / textureHeight,
      );
      gl.uniform1i(
        gradientSubtractProgram.uniforms.uPressure,
        pressure.first[2],
      );
      gl.uniform1i(
        gradientSubtractProgram.uniforms.uVelocity,
        velocity.first[2],
      );
      blit(velocity.second[1]);
      velocity.swap();

      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      displayProgram.bind();
      gl.uniform1i(displayProgram.uniforms.uTexture, density.first[2]);
      gl.uniform1f(displayProgram.uniforms.uLightMode, isLight ? 1.0 : 0.0);
      blit(null);

      rafId = requestAnimationFrame(update);
    }

    rafId = requestAnimationFrame(update);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, []);

  const isLight = themeMode === "light";

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        width: "100vw",
        height: "100vh",
        pointerEvents: "none",
        zIndex: -1,
        opacity: isLight ? 0.52 : 0.85,
        mixBlendMode: isLight ? "multiply" : "screen",
      }}
    />
  );
}
