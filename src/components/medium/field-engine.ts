import { IDLE_LEVEL, type FieldVoices } from "./field-score";
import { BANK_SIZE, RIBBON_POINTS, fragmentShader, ribbonFragmentShader, ribbonVertexShader, vertexShader } from "./field-shaders";

const DPR_CAP = 2;
const PIXEL_CAP = 2_900_000;
const PAGE_CAP = 0.35;
const BAND_TINT = 0.6;
const OPEN_SPAN = 1_000_000;
const WIDE_LINES = 170;
const PHONE_LINES = 94;

export function isRibbonPhone({ width, height }: { width: number; height: number }) {
  return width <= 700 && width <= height;
}

export function createFieldEngine(canvas: HTMLCanvasElement, band: HTMLElement, view: "band" | "page" | "ribbon") {
  const page = view === "page";
  const ribbon = view === "ribbon";
  const attributes = {
    antialias: ribbon, alpha: false, depth: false, stencil: false, failIfMajorPerformanceCaveat: true,
  };
  const webgl2 = canvas.getContext("webgl2", attributes) as WebGL2RenderingContext | null;
  // The ribbon needs WebGL 2; without it the home keeps its plain background.
  const context = webgl2 ?? (ribbon ? null : canvas.getContext("webgl", attributes) as WebGLRenderingContext | null);
  if (!context || context.isContextLost() ||
      !context.getShaderPrecisionFormat(context.FRAGMENT_SHADER, context.HIGH_FLOAT)?.precision) {
    throw new Error("High-precision WebGL unavailable");
  }

  const gl = context;
  const program = gl.createProgram();
  const vertex = gl.createShader(gl.VERTEX_SHADER);
  const fragment = gl.createShader(gl.FRAGMENT_SHADER);
  const buffer = ribbon ? null : gl.createBuffer();
  let disposed = false;

  function dispose() {
    disposed = true;
    gl.deleteProgram(program);
    gl.deleteShader(vertex);
    gl.deleteShader(fragment);
    gl.deleteBuffer(buffer);
  }

  if (!program || !vertex || !fragment || (!ribbon && !buffer)) {
    dispose();
    throw new Error("Could not allocate WebGL resources");
  }
  const statement = band.querySelector(".md-statement")!;
  let timeUniform: WebGLUniformLocation | null;
  let resolutionUniform: WebGLUniformLocation | null;
  let gridUniform: WebGLUniformLocation | null;
  let viewportUniform: WebGLUniformLocation | null;
  let originUniform: WebGLUniformLocation | null;
  let bandUniform: WebGLUniformLocation | null;
  let quietUniform: WebGLUniformLocation | null;
  let sourceUniform: WebGLUniformLocation | null;
  let spanUniform: WebGLUniformLocation | null;
  let countUniform: WebGLUniformLocation | null;
  let ribbonTimeUniform: WebGLUniformLocation | null;
  let linesUniform: WebGLUniformLocation | null;
  let phoneUniform: WebGLUniformLocation | null;
  const sourceData = new Float32Array(BANK_SIZE * 4);
  const spanData = new Float32Array(BANK_SIZE * 2);
  let epoch = 0;
  let width = 0;
  let height = 0;
  let ratio = 0;
  let geometry: number[] = [];
  let lines = 0;

  function setGrid(width: number, height: number) {
    const cell = Math.max(3, Math.sqrt(width * height / 83000));
    gl.uniform2f(gridUniform, Math.max(1, Math.floor(width / cell)), Math.max(1, Math.floor(height / cell)));
  }

  return {
    mode: "glsl" as const,
    async compile() {
      const parallel = gl.getExtension("KHR_parallel_shader_compile");
      gl.shaderSource(vertex, ribbon ? ribbonVertexShader : vertexShader);
      gl.shaderSource(fragment, ribbon ? ribbonFragmentShader : page ? "#define FIELD_PAGE\n" + fragmentShader : fragmentShader);
      gl.compileShader(vertex);
      gl.compileShader(fragment);
      gl.attachShader(program, vertex);
      gl.attachShader(program, fragment);
      gl.linkProgram(program);

      while (parallel && !disposed && !gl.isContextLost() &&
             !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) {
        await new Promise((resolve) => setTimeout(resolve, 16));
      }
      if (disposed) return;
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        throw new Error(gl.getProgramInfoLog(program) || "Could not link the field shaders");
      }

      gl.useProgram(program);
      if (!ribbon) {
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        const position = gl.getAttribLocation(program, "position");
        gl.enableVertexAttribArray(position);
        gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
      }

      timeUniform = gl.getUniformLocation(program, "uTime");
      gridUniform = gl.getUniformLocation(program, "uGrid");
      viewportUniform = gl.getUniformLocation(program, "uViewport");
      sourceUniform = gl.getUniformLocation(program, "uSource[0]");
      spanUniform = gl.getUniformLocation(program, "uSpan[0]");
      countUniform = gl.getUniformLocation(program, "uCount");
      const style = getComputedStyle(band);
      function colour(token: string) {
        const rgb = Number.parseInt(style.getPropertyValue(token).trim().slice(1), 16);
        return [(rgb >> 16) & 255, (rgb >> 8) & 255, rgb & 255];
      }
      const ground = colour("--color-bg");
      const deep = colour("--color-accent-deep");
      gl.uniform1f(gl.getUniformLocation(program, "uIdleLevel"), IDLE_LEVEL);
      if (ribbon) {
        ribbonTimeUniform = gl.getUniformLocation(program, "uRibbonTime");
        linesUniform = gl.getUniformLocation(program, "uLines");
        phoneUniform = gl.getUniformLocation(program, "uPhone");
        gl.clearColor(ground[0] / 255, ground[1] / 255, ground[2] / 255, 1);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        for (const [name, rgb] of [["uDeep", deep], ["uAccent", colour("--color-accent")], ["uLight", colour("--color-accent-light")]] as const) {
          gl.uniform3f(gl.getUniformLocation(program, name), rgb[0] / 255, rgb[1] / 255, rgb[2] / 255);
        }
        return;
      }
      resolutionUniform = gl.getUniformLocation(program, "uResolution");
      originUniform = gl.getUniformLocation(program, "uOrigin");
      bandUniform = gl.getUniformLocation(program, "uBand");
      quietUniform = gl.getUniformLocation(program, "uQuiet");
      const cap = page ? PAGE_CAP : 0;
      // Round the limit down so the 8-bit buffer cannot round a channel above it.
      const ceiling = ground.map((channel, i) => Math.floor(channel + (deep[i] - channel) * cap));
      for (const [name, rgb] of [["uGround", ground], ["uLight", colour("--color-text")], ["uDeep", deep], ["uCeiling", ceiling]] as const) {
        gl.uniform3f(gl.getUniformLocation(program, name), rgb[0] / 255, rgb[1] / 255, rgb[2] / 255);
      }
      gl.uniform1f(gl.getUniformLocation(program, "uCap"), cap);
      gl.uniform1f(gl.getUniformLocation(program, "uTint"), BAND_TINT);
    },
    resize(bounds: DOMRect) {
      if (ribbon) {
        const dpr = Math.min(devicePixelRatio, DPR_CAP, 2700 / Math.max(bounds.width, bounds.height));
        if (width === bounds.width && height === bounds.height && ratio === dpr) return false;
        ({ width, height } = bounds);
        ratio = dpr;
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
        gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
        gl.uniform2f(viewportUniform, width, height);
        const phone = isRibbonPhone(bounds);
        lines = phone ? PHONE_LINES : WIDE_LINES;
        gl.uniform1i(linesUniform, lines);
        gl.uniform1i(phoneUniform, Number(phone));
        setGrid(width, height);
        return true;
      }
      const text = statement.getBoundingClientRect();
      const viewport = page ? canvas.parentElement!.getBoundingClientRect() : bounds;
      const dpr = Math.min(devicePixelRatio, DPR_CAP,
        page ? Math.sqrt(PIXEL_CAP / (viewport.width * viewport.height)) : Infinity);
      const x = page ? scrollX : 0, y = page ? scrollY : 0;
      const bandBox = [bounds.left + x, bounds.top + y, bounds.width, bounds.height];
      const quiet = page ? [text.left + x, text.top + y, text.right + x, text.bottom + y] : [
        (text.left - bounds.left) / bounds.width, (bounds.bottom - text.bottom) / bounds.height,
        (text.right - bounds.left) / bounds.width, (bounds.bottom - text.top) / bounds.height,
      ];
      const nextGeometry = [viewport.width, viewport.height, dpr, ...bandBox.slice(page ? 0 : 2), ...quiet];
      if (nextGeometry.every((value, i) => value === geometry[i])) return false;
      geometry = nextGeometry;

      if (page) {
        gl.uniform4fv(bandUniform, bandBox);
      }
      gl.uniform4fv(quietUniform, quiet);

      if (width !== viewport.width || height !== viewport.height || ratio !== dpr) {
        ({ width, height } = viewport);
        ratio = dpr;
        canvas.width = Math.floor(width * ratio);
        canvas.height = Math.floor(height * ratio);
        gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
        gl.uniform2f(resolutionUniform, gl.drawingBufferWidth, gl.drawingBufferHeight);
        gl.uniform2f(viewportUniform, width, height);
      }
      setGrid(bounds.width, bounds.height);
      return true;
    },
    setVoices(voices: FieldVoices) {
      epoch = voices.length ? Math.min(...voices.map(({ start }) => start)) : 0;
      voices.forEach(({ source, start, end, automatic }, i) => {
        sourceData.set([source.x, source.y, source.wavelength, Number(automatic)], i * 4);
        spanData.set([start - epoch, Math.min(end - epoch, OPEN_SPAN)], i * 2);
      });
      if (voices.length) {
        gl.uniform4fv(sourceUniform, sourceData);
        gl.uniform2fv(spanUniform, spanData);
      }
      gl.uniform1i(countUniform, voices.length);
    },
    draw(time: number, x = 0, y = 0) {
      gl.uniform1f(timeUniform, time - epoch);
      if (ribbon) {
        gl.uniform1f(ribbonTimeUniform, time);
        gl.clear(gl.COLOR_BUFFER_BIT);
        webgl2!.drawArraysInstanced(gl.LINE_STRIP, 0, RIBBON_POINTS, lines);
        return;
      }
      if (page) gl.uniform2f(originUniform, x, y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose,
  };
}

export type FieldEngine = ReturnType<typeof createFieldEngine>;
