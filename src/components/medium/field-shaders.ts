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
