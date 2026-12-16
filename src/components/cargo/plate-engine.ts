import {
  BufferGeometry, Float32BufferAttribute, Mesh, OrthographicCamera, Scene, ShaderMaterial,
  Vector2, Vector3, Vector4, WebGLRenderer,
} from "three";
import type { PlateData } from "@/data/plates";

const vertexShader = `
  void main() {
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const fragmentShader = `
  uniform vec2 resolution;
  uniform float time;
  uniform int sourceCount;
  uniform vec4 sources[8];
  uniform vec3 sourceColors[8];
  uniform vec4 view;
  uniform vec2 pointer;
  uniform float pointerStrength;

  vec2 field(vec2 uv) {
    float aspect = resolution.x / resolution.y;
    vec2 size = vec2(min(3.0, 2.0 * aspect), min(2.0, 3.0 / aspect));
    vec2 p = (uv - 0.5) * size / view.w;
    float c = cos(view.x);
    float s = sin(view.x);
    return mat2(c, s, -s, c) * p + view.yz;
  }

  float envelope(float d) {
    float r = d / 0.56;
    return 1.0 / (1.0 + r * r);
  }

  void main() {
    vec2 p = field(gl_FragCoord.xy / resolution);
    float A = 0.0;
    float S = 0.0;
    vec3 weightedColor = vec3(0.0);
    for (int i = 0; i < 8; i++) {
      if (i >= sourceCount) break;
      float d = distance(p, sources[i].xy);
      float a = envelope(d);
      A += a * sin(sources[i].z * d - 1.2 * time + sources[i].w);
      S += a;
      weightedColor += a * sourceColors[i];
    }
    if (pointerStrength > 0.0) {
      float d = distance(p, field(pointer));
      float a = envelope(d) * pointerStrength;
      A += a * sin(26.0 * d - 1.2 * time);
      S += a;
      weightedColor += a;
    }
    float amplitude = A / max(S, 0.0001);
    float I = amplitude * amplitude;
    float E = 1.0 - exp(-1.70 * S);
    float fringe = pow(smoothstep(0.16, 0.81, I), 1.65);
    float shoulder = smoothstep(0.035, 0.38, I);
    float L = E * (0.89 * fringe + 0.11 * shoulder);
    vec3 C = weightedColor / max(S, 0.0001);
    C = mix(C, vec3(1.0), 0.38 * fringe);
    uint seed = uint(gl_FragCoord.x) + 4099u * uint(gl_FragCoord.y);
    seed = (seed ^ (seed >> 16u)) * 0x7feb352du;
    seed = (seed ^ (seed >> 15u)) * 0x846ca68bu;
    float grain = float(seed ^ (seed >> 16u)) / 4294967295.0 - 0.5;
    gl_FragColor = vec4(clamp(C * L + grain * 0.05 * sqrt(L), 0.0, 1.0), 1.0);
  }
`;

export function createPlateEngine(onLost: () => void, onRestored: () => void) {
  const canvas = document.createElement("canvas");
  const attributes = { antialias: false, alpha: false, depth: false, stencil: false };
  const context = canvas.getContext("webgl2", attributes);
  if (!(context instanceof WebGL2RenderingContext)) throw new Error("WebGL 2 unavailable");

  const renderer = new WebGLRenderer({ canvas, context, ...attributes });
  renderer.setScissorTest(true);
  const scene = new Scene();
  const camera = new OrthographicCamera();
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const uniforms = {
    resolution: { value: new Vector2() },
    time: { value: 0 },
    sourceCount: { value: 0 },
    sources: { value: Array.from({ length: 8 }, () => new Vector4()) },
    sourceColors: { value: Array.from({ length: 8 }, () => new Vector3()) },
    view: { value: new Vector4() },
    pointer: { value: new Vector2() },
    pointerStrength: { value: 0 },
  };
  const material = new ShaderMaterial({ vertexShader, fragmentShader, uniforms, depthTest: false, depthWrite: false });
  const triangle = new Mesh(geometry, material);
  triangle.frustumCulled = false;
  scene.add(triangle);

  let shaderFailed = false;
  let lastPlate: PlateData | undefined;
  renderer.debug.onShaderError = () => { shaderFailed = true; };
  canvas.addEventListener("webglcontextlost", onLost);
  // Three reinitializes its renderer and GPU resources before this listener runs.
  canvas.addEventListener("webglcontextrestored", () => {
    shaderFailed = false;
    lastPlate = undefined;
    renderer.setScissorTest(true);
    onRestored();
  });

  return {
    draw(
      target: CanvasRenderingContext2D, plate: PlateData, width: number, height: number,
      time: number, pointerX: number, pointerY: number, pointerStrength: number,
    ) {
      if (context.isContextLost()) return false;
      if (width > canvas.width || height > canvas.height) {
        renderer.setSize(Math.max(width, canvas.width), Math.max(height, canvas.height), false);
      }
      renderer.setViewport(0, 0, width, height);
      renderer.setScissor(0, 0, width, height);
      uniforms.resolution.value.set(width, height);
      if (lastPlate !== plate) {
        uniforms.sourceCount.value = plate.sources.length;
        uniforms.view.value.set(plate.view.rotation, plate.view.x, plate.view.y, plate.view.zoom);
        plate.sources.forEach((source, i) => {
          uniforms.sources.value[i].set(source.x, source.y, source.k, source.phase);
          const color = Number.parseInt(source.color.slice(1), 16);
          uniforms.sourceColors.value[i].set((color >> 16) / 255, ((color >> 8) & 255) / 255, (color & 255) / 255);
        });
        lastPlate = plate;
      }
      uniforms.time.value = time;
      uniforms.pointer.value.set(pointerX, pointerY);
      uniforms.pointerStrength.value = pointerStrength;
      renderer.render(scene, camera);
      if (shaderFailed) throw new Error("Plate shader failed");
      if (context.isContextLost()) return false;
      if (target.canvas.width !== width) target.canvas.width = width;
      if (target.canvas.height !== height) target.canvas.height = height;
      // The WebGL viewport starts at the bottom left, while drawImage crops from the top left.
      target.drawImage(canvas, 0, canvas.height - height, width, height, 0, 0, width, height);
      return true;
    },
  };
}
