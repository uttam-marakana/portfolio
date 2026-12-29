import { useContext, useEffect, useRef } from "react";
import { ThemeContext } from "../../context/theme-context";

const DEFAULT_CONFIG = {
  TEXTURE_DOWNSAMPLE: 1,
  DENSITY_DISSIPATION: 0.975,
  VELOCITY_DISSIPATION: 0.97,
  PRESSURE_DISSIPATION: 0.8,
  PRESSURE_ITERATIONS: 25,
  CURL: 22,
  SPLAT_RADIUS: 0.002,
  SIM_SPEED: 0.45,
};

export default function FluidSmokeCursor({ config: userConfig = {} }) {
  const { theme } = useContext(ThemeContext);
  const canvasRef = useRef(null);
  const isLightRef = useRef(theme !== "dark");

  useEffect(() => {
    isLightRef.current = theme !== "dark";
  }, [theme]);

  useEffect(() => {
    const isTouch = window.matchMedia("(pointer: coarse)").matches;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (isTouch || reducedMotion) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const config = { ...DEFAULT_CONFIG, ...userConfig };
    const params = {
      alpha: true,
      depth: false,
      stencil: false,
      antialias: false,
      premultipliedAlpha: false,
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

    gl.clearColor(0, 0, 0, 0);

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
       varying vec2 vUv; uniform sampler2D uTexture; uniform float uIsLight;
       void main () {
         vec3 c = texture2D(uTexture, vUv).rgb;
         float intensity = clamp(max(c.r, max(c.g, c.b)), 0.0, 1.0);
         if (uIsLight > 0.5) {
           float minC = min(c.r, min(c.g, c.b));
           vec3 vivid = clamp((c - minC * 0.8) * 1.25, 0.08, 0.92);
           float a = clamp(intensity * 0.9, 0.0, 0.78);
           gl_FragColor = vec4(vivid, a);
         } else {
           gl_FragColor = vec4(c, intensity);
         }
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
      textureWidth = Math.max(
        1,
        gl.drawingBufferWidth >> config.TEXTURE_DOWNSAMPLE,
      );
      textureHeight = Math.max(
        1,
        gl.drawingBufferHeight >> config.TEXTURE_DOWNSAMPLE,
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
      color: [0.9, 0.4, 1.0],
    };
    let moveCount = 0;
    let colorArr = [0.9, 0.4, 1.0];

    function splat(x, y, dx, dy, color) {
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
      gl.uniform1f(splatProgram.uniforms.radius, config.SPLAT_RADIUS);
      blit(velocity.second[1]);
      velocity.swap();

      gl.uniform1i(splatProgram.uniforms.uTarget, density.first[2]);
      gl.uniform3f(
        splatProgram.uniforms.color,
        color[0] * 0.3,
        color[1] * 0.3,
        color[2] * 0.3,
      );
      blit(density.second[1]);
      density.swap();
    }

    const nextSmokeColor = () => {
      const hue = Math.random() * Math.PI * 2;
      return [
        0.55 + 0.45 * Math.sin(hue),
        0.55 + 0.45 * Math.sin(hue + (Math.PI * 2) / 3),
        0.55 + 0.45 * Math.sin(hue + (Math.PI * 4) / 3),
      ];
    };

    const onPointerMove = (e) => {
      moveCount++;
      if (moveCount > 25) {
        colorArr = nextSmokeColor();
        moveCount = 0;
      }
      if (!pointer.hasPos) {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        pointer.hasPos = true;
      }
      pointer.dx = (e.clientX - pointer.x) * 4.5;
      pointer.dy = (e.clientY - pointer.y) * 4.5;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.color = colorArr;
      pointer.moved = true;
    };

    const onPointerDown = (e) => {
      colorArr = nextSmokeColor();
      const angle = Math.random() * Math.PI * 2;
      const force = 45;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.hasPos = true;
      pointer.dx = Math.cos(angle) * force;
      pointer.dy = Math.sin(angle) * force;
      pointer.color = colorArr;
      pointer.moved = true;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });

    let lastTime = Date.now();
    let rafId = 0;

    function update() {
      resizeCanvas();
      const now = Date.now();
      const dt = Math.min((now - lastTime) / 1000, 0.016) * config.SIM_SPEED;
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
        config.VELOCITY_DISSIPATION,
      );
      blit(velocity.second[1]);
      velocity.swap();

      gl.uniform1i(advectionProgram.uniforms.uVelocity, velocity.first[2]);
      gl.uniform1i(advectionProgram.uniforms.uSource, density.first[2]);
      gl.uniform1f(
        advectionProgram.uniforms.dissipation,
        config.DENSITY_DISSIPATION,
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
      gl.uniform1f(vorticityProgram.uniforms.curl, config.CURL);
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
      gl.uniform1f(clearProgram.uniforms.value, config.PRESSURE_DISSIPATION);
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
      for (let i = 0; i < config.PRESSURE_ITERATIONS; i++) {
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
      gl.uniform1f(
        displayProgram.uniforms.uIsLight,
        isLightRef.current ? 1.0 : 0.0,
      );
      blit(null);

      rafId = requestAnimationFrame(update);
    }

    rafId = requestAnimationFrame(update);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [userConfig]);

  const isDark = theme === "dark";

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
        zIndex: 9999,
        opacity: isDark ? 0.85 : 0.75,
        mixBlendMode: isDark ? "screen" : "multiply",
      }}
    />
  );
}
