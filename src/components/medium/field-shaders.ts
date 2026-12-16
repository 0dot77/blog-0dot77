export const SUBSTEPS = 3;
export const SPEED_SQUARED = 0.43;
export const DAMPING = 0.003;
export const BANK_SIZE = 8;
export const DPR_CAP = 2;

export const vertexShader = `
  void main() {
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

export const stepShader = `
  uniform sampler2D state;
  uniform vec4 sources[${BANK_SIZE}];
  uniform int sourceCount;

  float heightAt(ivec2 cell, ivec2 last) {
    return texelFetch(state, clamp(cell, ivec2(0), last), 0).r;
  }

  void main() {
    ivec2 cell = ivec2(gl_FragCoord.xy);
    ivec2 last = textureSize(state, 0) - 1;
    vec2 heights = texelFetch(state, cell, 0).rg;
    float u = heights.x;
    float velocity = u - heights.y;
    float laplacian = heightAt(cell + ivec2(1, 0), last)
                    + heightAt(cell - ivec2(1, 0), last)
                    + heightAt(cell + ivec2(0, 1), last)
                    + heightAt(cell - ivec2(0, 1), last) - 4.0 * u;

    ivec2 edges = min(cell, last - cell);
    float sponge = 1.0 - smoothstep(0.0, 16.0, float(min(edges.x, edges.y)));
    float damping = ${DAMPING} + 0.24 * sponge;

    float force = 0.0;
    for (int i = 0; i < sourceCount; ++i) {
      vec2 offset = gl_FragCoord.xy - sources[i].xy;
      float distanceSquared = dot(offset, offset);
      if (distanceSquared < 49.0) {
        force += sources[i].w * exp(-distanceSquared / 4.5);
      }
    }

    float next = u + (1.0 - damping) * velocity + ${SPEED_SQUARED} * laplacian + force;
    // Smooth the narrow forcing footprint for display without feeding it back into the solver.
    vec2 size = vec2(last + 1);
    vec2 p = gl_FragCoord.xy;
    float filtered = 0.2 * (u
      + texture(state, (p + vec2(-1.5, -1.5)) / size).r
      + texture(state, (p + vec2( 1.5, -1.5)) / size).r
      + texture(state, (p + vec2(-1.5,  1.5)) / size).r
      + texture(state, (p + vec2( 1.5,  1.5)) / size).r);
    gl_FragColor = (isnan(next) || isinf(next))
      ? vec4(0.0)
      : vec4(clamp(next, -4.0, 4.0), u, filtered, 0.0);
  }
`;

const display = `
  uniform vec2 resolution;
  uniform vec2 grid;
  uniform vec4 quiet;
  uniform vec3 ground;
  uniform vec3 light;

  float hash(uint seed) {
    seed = (seed ^ (seed >> 16u)) * 0x7feb352du;
    seed = (seed ^ (seed >> 15u)) * 0x846ca68bu;
    return float(seed ^ (seed >> 16u)) / 4294967295.0;
  }

  vec4 shade(float signal, vec2 uv) {
    float crest = max(0.0, signal - 0.006);
    float exposure = 1.0 - exp(-3.4 * crest);
    float luminance = 0.56 * pow(exposure, 1.6);

    vec2 cell = uv * grid;
    vec2 edge = min(cell, grid - cell);
    luminance *= smoothstep(0.0, 13.0, min(edge.x, edge.y));

    vec2 outside = max(max(quiet.xy - uv, uv - quiet.zw), 0.0);
    float distanceToStatement = length(outside * grid);
    uint seed = uint(gl_FragCoord.x) + 4099u * uint(gl_FragCoord.y);
    float grain = hash(seed) - hash(seed ^ 0x9e3779b9u);
    luminance += grain * min(luminance, 0.001);
    luminance *= mix(0.12, 1.0, smoothstep(0.0, 16.0, distanceToStatement));

    // Both tokens are already in display space.
    return vec4(mix(ground, light, clamp(luminance, 0.0, 1.0)), 1.0);
  }
`;

export const shadowShader = `
  uniform sampler2D state;
  ${display}

  // Cubic B-spline weights paired so the sampler can interpolate each pair.
  vec4 cubic(float t) {
    float s = 1.0 - t;
    return vec4(s*s*s, 4.0 - 6.0*t*t + 3.0*t*t*t,
                4.0 - 6.0*s*s + 3.0*s*s*s, t*t*t) / 6.0;
  }

  float sampleField(vec2 uv) {
    vec2 cell = uv * grid - 0.5;
    vec2 origin = floor(cell) + 0.5;
    vec4 x = cubic(fract(cell.x));
    vec4 y = cubic(fract(cell.y));
    vec2 xPair = vec2(x.x + x.y, x.z + x.w);
    vec2 yPair = vec2(y.x + y.y, y.z + y.w);
    vec2 sx = (origin.x + vec2(-1.0 + x.y / xPair.x, 1.0 + x.w / xPair.y)) / grid.x;
    vec2 sy = (origin.y + vec2(-1.0 + y.y / yPair.x, 1.0 + y.w / yPair.y)) / grid.y;
    float lower = mix(texture(state, vec2(sx.x, sy.x)).b, texture(state, vec2(sx.y, sy.x)).b, xPair.y);
    float upper = mix(texture(state, vec2(sx.x, sy.y)).b, texture(state, vec2(sx.y, sy.y)).b, xPair.y);
    return mix(lower, upper, yPair.y);
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / resolution;
    gl_FragColor = shade(1.9 * sampleField(uv), uv);
  }
`;

export const analyticShader = `
  uniform vec4 sources[${BANK_SIZE}];
  uniform vec4 timing[${BANK_SIZE}];
  uniform int sourceCount;
  ${display}

  void main() {
    vec2 uv = gl_FragCoord.xy / resolution;
    vec2 cell = uv * grid;
    float wave = 0.0;
    for (int i = 0; i < sourceCount; ++i) {
      float distanceToSource = distance(cell, sources[i].xy);
      float travel = distanceToSource / ${Math.sqrt(SPEED_SQUARED) * SUBSTEPS * 30};
      float age = timing[i].x - travel;
      float hold = mix(0.23 + 0.77 * (1.0 - smoothstep(1.6, 1.85, age)), 1.0, timing[i].z);
      float attack = smoothstep(0.0, 0.25, age);
      float release = 1.0 - smoothstep(timing[i].y, timing[i].y + 0.5, age);
      // Round 2's distance-attenuated sine superposition with a travelling envelope.
      float radius = distanceToSource / 33.0;
      float attenuation = 1.0 / (1.0 + radius * radius);
      wave += attenuation * sources[i].w * attack * hold * release
            * sin(sources[i].z * age * ${SUBSTEPS * 30}.0);
    }
    gl_FragColor = shade(wave, uv);
  }
`;
