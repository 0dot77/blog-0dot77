export const BANK_SIZE = 8;
export const ATTACK = 0.25; // Seconds for the source to reach full strength.
export const RELEASE = 0.5; // Seconds for the source to fade after leaving.
const SPEED = 59.0; // Radial travel speed in cells per second.
const FOOTPRINT = 1.125; // Wavelength attenuation from the Gaussian source.
const GAIN = 2.5; // Overall wave height before shading.
const CORE = 2.5; // Minimum distance in the radial amplitude term, in cells.
const ABSORB = 0.0035; // Attenuation per cell of travel.
const PHASE = -2.15; // Phase offset of the oscillation, in radians.

export const vertexShader = `
  attribute vec2 position;

  void main() {
    gl_Position = vec4(position, 0.0, 1.0);
  }
`;

export const fragmentShader = `
  precision highp float;

  uniform float uTime;
  uniform vec2 uResolution;
  uniform vec2 uGrid;
  uniform vec2 uViewport;
  uniform vec2 uOrigin;
  uniform vec4 uBand;
  uniform vec4 uQuiet;
  uniform vec3 uGround;
  uniform vec3 uLight;
  uniform vec3 uDeep;
  uniform vec3 uCeiling;
  uniform float uCap;
  uniform float uTint;
  uniform float uIdleLevel;
  uniform vec4 uSource[${BANK_SIZE}];
  uniform vec2 uSpan[${BANK_SIZE}];
  uniform int uCount;

  float hash(vec2 pixel) {
    vec3 p = fract(vec3(pixel.xyx) * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  vec4 shade(float signal, vec2 uv) {
    float crest = max(0.0, signal - 0.006);
#ifdef FIELD_PAGE
    if (crest == 0.0) return vec4(uGround, 1.0);
#endif
    float exposure = 1.0 - exp(-3.4 * crest);
    float tone = pow(exposure, 1.6);
    float luminance = 0.56 * tone;

#ifdef FIELD_PAGE
    vec2 cellsPerUnit = uGrid / uBand.zw;
    vec2 cell = (uv - uBand.xy) * cellsPerUnit;
    vec2 bandPixel = vec2(uv.x - uBand.x, uBand.y + uBand.w - uv.y);
    vec2 pixel = floor(bandPixel * (uResolution / uViewport));
#else
    vec2 cellsPerUnit = uGrid;
    vec2 cell = uv * uGrid;
    vec2 pixel = floor(gl_FragCoord.xy);
#endif
    vec2 edge = min(cell, uGrid - cell);
    float fade = smoothstep(0.0, 13.0, min(edge.x, edge.y));
    luminance *= fade;

    vec2 outside = max(max(uQuiet.xy - uv, uv - uQuiet.zw), 0.0);
    float distanceToStatement = length(outside * cellsPerUnit);
    float grain = hash(pixel) - hash(pixel + vec2(19.0, 43.0));
    float quiet = mix(0.12, 1.0, smoothstep(0.0, 16.0, distanceToStatement));
    luminance += grain * min(luminance, 0.001);
    luminance *= quiet;

    // The tokens are already in display space.
    vec3 hue = uDeep / max(uDeep.r, max(uDeep.g, uDeep.b));
    vec3 light = uLight * mix(vec3(1.0), hue, uTint * tone);
    vec3 colour = mix(uGround, light, clamp(luminance, 0.0, 1.0));
#ifdef FIELD_PAGE
    if (fade < 1.0) {
      float deep = uCap * tone * (1.0 - fade);
      deep += grain * min(deep, 0.001);
      colour += (uDeep - uGround) * min(uCap, deep * quiet);
      if (fade == 0.0) colour = min(colour, uCeiling);
    }
#endif
    return vec4(colour, 1.0);
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / uResolution;
#ifdef FIELD_PAGE
    uv = uOrigin + vec2(uv.x, 1.0 - uv.y) * uViewport;
    vec2 cellsPerUnit = uGrid / uBand.zw;
    vec2 cell = (uv - uBand.xy) * cellsPerUnit;
#else
    vec2 cell = uv * uGrid;
#endif
    float wave = 0.0;

    for (int i = 0; i < ${BANK_SIZE}; i++) {
      if (i >= uCount) break;
      vec4 source = uSource[i];
      vec2 span = uSpan[i];
#ifdef FIELD_PAGE
      vec2 src = (source.xy - uBand.xy) * cellsPerUnit;
#else
      vec2 src = vec2(source.x, 1.0 - source.y) * uGrid;
#endif
      float d = distance(cell, src);
      float age = uTime - span.x - d / ${SPEED.toFixed(1)};
      float held = span.y - span.x;
      if (age <= 0.0 || age >= held + ${RELEASE}) continue;
      float level = mix(1.0 - 0.77 * smoothstep(1.6, 1.85, age), uIdleLevel, source.w);
      float envelope = level * smoothstep(0.0, ${ATTACK}, age)
                           * (1.0 - smoothstep(held, held + ${RELEASE}, age));
      float k = 6.2831853 / source.z;
      float amplitude = ${GAIN} * exp(-${FOOTPRINT} * k * k)
                        / sqrt(k * max(d, ${CORE})) * exp(-${ABSORB} * d);
      wave += amplitude * envelope * sin(${PHASE} - k * ${SPEED.toFixed(1)} * age);
    }

    gl_FragColor = shade(wave, uv);
  }
`;

const LIFT = 7.0; // CSS pixels of transverse displacement per unit of wave.
const GLOW = 0.12;
export const RIBBON_POINTS = 769;

export const ribbonVertexShader = `#version 300 es
  precision highp float;

  uniform float uTime;
  uniform float uRibbonTime;
  uniform vec2 uViewport;
  uniform vec2 uGrid;
  uniform int uLines;
  uniform bool uPhone;
  uniform vec3 uDeep;
  uniform vec3 uAccent;
  uniform vec3 uLight;
  uniform float uIdleLevel;
  uniform vec4 uSource[${BANK_SIZE}];
  uniform vec2 uSpan[${BANK_SIZE}];
  uniform int uCount;

  out vec4 ink;

  // Evaluate the production field at the undeformed position of each line vertex.
  float dampedWave(vec2 cell) {
    float wave = 0.0;
    for (int i = 0; i < ${BANK_SIZE}; i++) {
      if (i >= uCount) break;
      vec4 source = uSource[i];
      vec2 span = uSpan[i];
      float d = distance(cell, source.xy * (uGrid / uViewport));
      float age = uTime - span.x - d / ${SPEED.toFixed(1)};
      float held = span.y - span.x;
      if (age <= 0.0 || age >= held + ${RELEASE}) continue;
      float level = mix(1.0 - 0.77 * smoothstep(1.6, 1.85, age), uIdleLevel, source.w);
      float envelope = level * smoothstep(0.0, ${ATTACK}, age)
                           * (1.0 - smoothstep(held, held + ${RELEASE}, age));
      float k = 6.2831853 / source.z;
      float amplitude = ${GAIN} * exp(-${FOOTPRINT} * k * k)
                        / sqrt(k * max(d, ${CORE})) * exp(-${ABSORB} * d);
      wave += amplitude * envelope * sin(${PHASE} - k * ${SPEED.toFixed(1)} * age);
    }
    return wave;
  }

  void main() {
    float u = float(gl_VertexID) / ${(RIBBON_POINTS - 1).toFixed(1)};
    float f = 2.0 * (float(gl_InstanceID) / float(uLines - 1)) - 1.0;
    float t = uRibbonTime;
    float x = u * 1.24 - 0.12;
    float p = x * 6.5 - 1.18;
    float a = cos(p - 0.22 * t + f * 1.4);
    float b = sin(1.61 * p + 0.27 * t - f * 2.6);
    float c = sin(2.27 * p - 0.11 * t + f * 1.7);
    float y = 0.462 + 0.115 * a + 0.153 * b + 0.045 * c + 0.176 * f;
    y += 0.033 * sin(p + f * 5.6 + 0.3 * t);
    x += 0.05 * sin(p + 3.9 * f - 0.21 * t);
    vec2 pos = uPhone ? vec2(1.0 - y, x) : vec2(x, y);

    float wave = dampedWave(pos * uGrid);
    if (uPhone) pos.x -= ${LIFT.toFixed(1)} * wave / uViewport.x;
    else pos.y += ${LIFT.toFixed(1)} * wave / uViewport.y;

    float bell = 1.6 * f + 0.45 * sin(1.4 * p - 0.23 * t);
    float light = exp(-bell * bell);
    float value = clamp(0.18 + 0.7 * light + ${GLOW} * wave, 0.0, 1.0);
    float opacity = (0.24 + 0.50 * light) * (0.74 + 0.26 * cos(2.5 * p - 3.7 * f));
    vec3 color = mix(mix(uDeep, uAccent, smoothstep(0.0, 0.70, value)),
                     uLight, smoothstep(0.70, 1.0, value));
    ink = vec4(color, opacity);
    gl_Position = vec4(2.0 * pos.x - 1.0, 1.0 - 2.0 * pos.y, 0.0, 1.0);
  }
`;

export const ribbonFragmentShader = `#version 300 es
  precision highp float;
  in vec4 ink;
  out vec4 fragment;

  void main() {
    fragment = ink;
  }
`;
