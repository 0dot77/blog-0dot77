import {
  BufferGeometry, ClampToEdgeWrapping, Float32BufferAttribute, HalfFloatType, LinearFilter,
  Mesh, OrthographicCamera, RGBAFormat, Scene, ShaderMaterial, Vector2, Vector3, Vector4,
  WebGLRenderer, WebGLRenderTarget,
} from "three";
import { amplitudeAt, HZ, IDLE_LEVEL, type FieldVoices } from "./field-score";
import {
  analyticShader, BANK_SIZE, DPR_CAP, shadowShader, SPEED_SQUARED, stepShader, SUBSTEPS, vertexShader,
} from "./field-shaders";

export function createFieldEngine(canvas: HTMLCanvasElement) {
  const attributes = {
    antialias: false, alpha: false, depth: false, stencil: false, failIfMajorPerformanceCaveat: true,
  };
  const context = canvas.getContext("webgl2", attributes);
  if (!(context instanceof WebGL2RenderingContext) || context.isContextLost()) throw new Error("WebGL2 unavailable");

  const gl = context;
  const renderer = new WebGLRenderer({ canvas, context: gl, ...attributes });
  renderer.autoClear = false;
  renderer.setClearColor(0, 0);
  let shaderFailed = false;
  renderer.debug.onShaderError = () => { shaderFailed = true; };

  const scene = new Scene();
  const camera = new OrthographicCamera();
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const state = { value: null as WebGLRenderTarget["texture"] | null };
  const slots = Array.from({ length: BANK_SIZE }, () => new Vector4());
  const timing = Array.from({ length: BANK_SIZE }, () => new Vector4());
  const uniforms = {
    state,
    sources: { value: slots },
    timing: { value: timing },
    sourceCount: { value: 0 },
    resolution: { value: new Vector2() },
    grid: { value: new Vector2() },
    quiet: { value: new Vector4() },
    ground: { value: new Vector3() },
    light: { value: new Vector3() },
  };
  const materials = [stepShader, shadowShader, analyticShader].map((fragmentShader) =>
    new ShaderMaterial({ vertexShader, fragmentShader, uniforms, depthTest: false, depthWrite: false }),
  );
  const [step, shadow, analytic] = materials;
  const triangle = new Mesh(geometry, analytic);
  triangle.frustumCulled = false;
  scene.add(triangle);

  const band = canvas.closest(".md-band")!;
  const statement = band.querySelector(".md-statement")!;
  const style = getComputedStyle(band);
  for (const [token, color] of [["--color-bg", uniforms.ground.value], ["--color-text", uniforms.light.value]] as const) {
    const rgb = Number.parseInt(style.getPropertyValue(token).trim().slice(1), 16);
    color.set((rgb >> 16) / 255, ((rgb >> 8) & 255) / 255, (rgb & 255) / 255);
  }

  let floatSupported = !!(gl.getExtension("EXT_color_buffer_float") ||
    gl.getExtension("EXT_color_buffer_half_float"));
  let read: WebGLRenderTarget | undefined;
  let write: WebGLRenderTarget | undefined;
  const displaySize = new Vector3();

  function clear() {
    for (const target of [read, write]) {
      if (!target) continue;
      renderer.setRenderTarget(target);
      renderer.clear(true, false, false);
    }
    renderer.setRenderTarget(null);
  }

  function resize() {
    const bounds = band.getBoundingClientRect();
    const text = statement.getBoundingClientRect();
    const { width, height } = bounds;
    const ratio = Math.min(devicePixelRatio, DPR_CAP);
    const quiet = new Vector4(
      (text.left - bounds.left) / width, (bounds.bottom - text.bottom) / height,
      (text.right - bounds.left) / width, (bounds.bottom - text.top) / height,
    );
    if (displaySize.x === width && displaySize.y === height && displaySize.z === ratio) {
      const changed = !uniforms.quiet.value.equals(quiet);
      uniforms.quiet.value.copy(quiet);
      return changed;
    }

    displaySize.set(width, height, ratio);
    renderer.setDrawingBufferSize(width, height, ratio);
    renderer.getDrawingBufferSize(uniforms.resolution.value);
    uniforms.quiet.value.copy(quiet);
    const cell = Math.max(3, Math.sqrt(width * height / 83000));
    const columns = Math.max(1, Math.floor(width / cell));
    const rows = Math.max(1, Math.floor(height / cell));
    uniforms.grid.value.set(columns, rows);
    if (!floatSupported || (read?.width === columns && read.height === rows)) return true;

    read?.dispose();
    write?.dispose();
    const options = {
      format: RGBAFormat, type: HalfFloatType, depthBuffer: false, stencilBuffer: false,
      generateMipmaps: false, wrapS: ClampToEdgeWrapping, wrapT: ClampToEdgeWrapping,
      minFilter: LinearFilter, magFilter: LinearFilter,
    };
    read = new WebGLRenderTarget(columns, rows, options);
    write = new WebGLRenderTarget(columns, rows, options);
    for (const target of [read, write]) {
      renderer.setRenderTarget(target);
      floatSupported = floatSupported && gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    }
    renderer.setRenderTarget(null);
    if (floatSupported) clear();
    else {
      read.dispose();
      write.dispose();
      read = write = undefined;
    }
    return true;
  }

  function fillSlots(voices: FieldVoices, time: number, forcing: boolean) {
    const { x: width, y: height } = uniforms.grid.value;
    let count = 0;
    for (const voice of voices) {
      const { source, start, end, automatic } = voice;
      const strength = forcing ? amplitudeAt(voice, time) : (automatic ? IDLE_LEVEL : 1);
      if (strength === 0) continue;

      const frequency = 2 * Math.PI * Math.sqrt(SPEED_SQUARED) / source.wavelength;
      const phase = frequency * (time - start) * HZ * SUBSTEPS;
      slots[count].set(source.x * width, (1 - source.y) * height, frequency,
        forcing ? 0.22 * strength * Math.sin(phase) : strength);
      timing[count].set(time - start, Math.min(time + 1, end) - start, Number(automatic), 0);
      count++;
    }
    uniforms.sourceCount.value = count;
  }

  return {
    get mode() { return read ? "sim" as const : "analytic" as const; },
    resize,
    clear,
    async compile() {
      // Start each compile before yielding, while the canvas is hidden.
      const passes = read ? materials : [analytic];
      const jobs = passes.map((material) => {
        triangle.material = material;
        renderer.setRenderTarget(material === step ? write ?? null : null);
        return renderer.compileAsync(scene, camera);
      });
      renderer.setRenderTarget(null);
      await Promise.all(jobs);
    },
    advance(voices: FieldVoices, time: number) {
      if (!read || !write) return;
      triangle.material = step;
      for (let substep = 0; substep < SUBSTEPS; substep++) {
        fillSlots(voices, time + substep / (HZ * SUBSTEPS), true);
        state.value = read.texture;
        renderer.setRenderTarget(write);
        renderer.render(scene, camera);
        [read, write] = [write, read];
      }
    },
    draw(voices: FieldVoices, time: number) {
      if (gl.isContextLost()) return false;
      triangle.material = read ? shadow : analytic;
      state.value = read?.texture ?? null;
      if (!read) fillSlots(voices, time, false);
      renderer.setRenderTarget(null);
      renderer.render(scene, camera);
      return !shaderFailed && !gl.isContextLost();
    },
    dispose() {
      renderer.setRenderTarget(null);
      read?.dispose();
      write?.dispose();
      geometry.dispose();
      for (const material of materials) material.dispose();
      renderer.dispose();
    },
  };
}

export type FieldEngine = ReturnType<typeof createFieldEngine>;
