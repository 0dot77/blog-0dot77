import { IDLE_LEVEL, type FieldVoices } from "./field-score";
import { BANK_SIZE, fragmentShader, vertexShader } from "./field-shaders";

const DPR_CAP = 2;
const OPEN_SPAN = 1_000_000;

export function createFieldEngine(canvas: HTMLCanvasElement) {
  const attributes = {
    antialias: false, alpha: false, depth: false, stencil: false, failIfMajorPerformanceCaveat: true,
  };
  const context = (canvas.getContext("webgl2", attributes) ??
    canvas.getContext("webgl", attributes)) as WebGL2RenderingContext | WebGLRenderingContext | null;
  if (!context || context.isContextLost() ||
      !context.getShaderPrecisionFormat(context.FRAGMENT_SHADER, context.HIGH_FLOAT)?.precision) {
    throw new Error("High-precision WebGL unavailable");
  }

  const gl = context;
  const program = gl.createProgram();
  const vertex = gl.createShader(gl.VERTEX_SHADER);
  const fragment = gl.createShader(gl.FRAGMENT_SHADER);
  const buffer = gl.createBuffer();
  let disposed = false;

  function dispose() {
    disposed = true;
    gl.deleteProgram(program);
    gl.deleteShader(vertex);
    gl.deleteShader(fragment);
    gl.deleteBuffer(buffer);
  }

  if (!program || !vertex || !fragment || !buffer) {
    dispose();
    throw new Error("Could not allocate WebGL resources");
  }
  const band = canvas.closest(".md-band")!;
  const statement = band.querySelector(".md-statement")!;
  let timeUniform: WebGLUniformLocation | null;
  let resolutionUniform: WebGLUniformLocation | null;
  let gridUniform: WebGLUniformLocation | null;
  let quietUniform: WebGLUniformLocation | null;
  let sourceUniform: WebGLUniformLocation | null;
  let spanUniform: WebGLUniformLocation | null;
  let countUniform: WebGLUniformLocation | null;
  const sourceData = new Float32Array(BANK_SIZE * 4);
  const spanData = new Float32Array(BANK_SIZE * 2);
  let epoch = 0;
  let width = 0;
  let height = 0;
  let ratio = 0;
  let quiet: number[] = [];

  return {
    mode: "glsl" as const,
    async compile() {
      const parallel = gl.getExtension("KHR_parallel_shader_compile");
      gl.shaderSource(vertex, vertexShader);
      gl.shaderSource(fragment, fragmentShader);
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
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const position = gl.getAttribLocation(program, "position");
      gl.enableVertexAttribArray(position);
      gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

      timeUniform = gl.getUniformLocation(program, "uTime");
      resolutionUniform = gl.getUniformLocation(program, "uResolution");
      gridUniform = gl.getUniformLocation(program, "uGrid");
      quietUniform = gl.getUniformLocation(program, "uQuiet");
      sourceUniform = gl.getUniformLocation(program, "uSource[0]");
      spanUniform = gl.getUniformLocation(program, "uSpan[0]");
      countUniform = gl.getUniformLocation(program, "uCount");
      const style = getComputedStyle(band);
      for (const [token, name] of [["--color-bg", "uGround"], ["--color-text", "uLight"]]) {
        const rgb = Number.parseInt(style.getPropertyValue(token).trim().slice(1), 16);
        gl.uniform3f(gl.getUniformLocation(program, name), (rgb >> 16) / 255, ((rgb >> 8) & 255) / 255, (rgb & 255) / 255);
      }
      gl.uniform1f(gl.getUniformLocation(program, "uIdleLevel"), IDLE_LEVEL);
    },
    resize() {
      const bounds = band.getBoundingClientRect();
      const text = statement.getBoundingClientRect();
      const dpr = Math.min(devicePixelRatio, DPR_CAP);
      const nextQuiet = [
        (text.left - bounds.left) / bounds.width, (bounds.bottom - text.bottom) / bounds.height,
        (text.right - bounds.left) / bounds.width, (bounds.bottom - text.top) / bounds.height,
      ];
      const quietChanged = nextQuiet.some((value, i) => value !== quiet[i]);
      if (quietChanged) {
        quiet = nextQuiet;
        gl.uniform4fv(quietUniform, quiet);
      }
      if (width === bounds.width && height === bounds.height && ratio === dpr) return quietChanged;

      ({ width, height } = bounds);
      ratio = dpr;
      canvas.width = Math.floor(width * ratio);
      canvas.height = Math.floor(height * ratio);
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.uniform2f(resolutionUniform, gl.drawingBufferWidth, gl.drawingBufferHeight);
      const cell = Math.max(3, Math.sqrt(width * height / 83000));
      gl.uniform2f(gridUniform, Math.max(1, Math.floor(width / cell)), Math.max(1, Math.floor(height / cell)));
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
    draw(time: number) {
      if (gl.isContextLost()) return false;
      gl.uniform1f(timeUniform, time - epoch);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      return true;
    },
    dispose,
  };
}

export type FieldEngine = ReturnType<typeof createFieldEngine>;
