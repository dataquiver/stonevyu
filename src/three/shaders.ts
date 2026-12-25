export const screenVertex = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`

/**
 * Stone to room. A marble plane rotates from upright to flat by ray casting,
 * then settles into the floor of the photograph. The rest of the photo starts
 * dark and is lit zone by zone through a hand-drawn mask (uZones).
 */
export const roomFragment = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D uMarble, uPhoto, uZones;
uniform float uPhotoAspect, uAspect, uAlpha, uTilt, uSettle, uFloor, uStone, uDaylight, uFurniture, uRest;
uniform vec2 uMarbleView;
uniform vec3 uCamera;

vec2 coverUv(vec2 s) {
  vec2 scale = uAspect > uPhotoAspect ? vec2(1.0, uPhotoAspect / uAspect) : vec2(uAspect / uPhotoAspect, 1.0);
  scale /= uCamera.z;
  vec2 centre = clamp(uCamera.xy, scale * 0.5, 1.0 - scale * 0.5);
  return centre + (s - 0.5) * scale;
}

void main() {
  vec2 uv = coverUv(vUv);
  vec3 photo = texture2D(uPhoto, uv).rgb;
  vec3 zone = texture2D(uZones, vec2(uv.x, 0.5 + uv.y * 0.5)).rgb;
  float furniture = texture2D(uZones, vec2(uv.x, uv.y * 0.5)).r;
  float rest = clamp(1.0 - zone.r - zone.g - zone.b - furniture, 0.0, 1.0);

  // Stone walls are revealed from the floor upwards.
  float wall = smoothstep(0.0, 0.16, uStone * 1.25 - uv.y);
  float light = 0.035
    + zone.r * uFloor * mix(0.62, 1.0, uDaylight)
    + zone.g * wall * mix(0.7, 1.0, uDaylight)
    + zone.b * uDaylight
    + furniture * uFurniture
    + rest * uRest;
  light = clamp(light, 0.0, 1.0);
  vec3 room = photo * light;
  // Daylight overshoots a little as it arrives, like eyes adjusting.
  room += photo * zone.b * uDaylight * (1.0 - uDaylight) * 1.6;

  // The slab: a plane hinged below the lens, tilting away to horizontal.
  float angle = uTilt * 1.4;
  vec2 p = (vUv - 0.5) * vec2(1.0, 1.0 / uAspect);
  vec3 ray = vec3(p, -1.0);
  vec3 origin = vec3(0.0, -0.17 * smoothstep(0.0, 1.0, uTilt), -1.0);
  vec3 normal = vec3(0.0, sin(angle), cos(angle));
  float hit = dot(normal, origin) / dot(normal, ray);
  vec3 at = ray * hit - origin;
  vec2 local = vec2(at.x, dot(at, vec3(0.0, cos(angle), -sin(angle))));
  vec2 muv = 0.5 + local * vec2(1.0, uAspect) * uMarbleView;
  float onSlab = step(0.0, hit) * smoothstep(1.62, 1.5, muv.y);
  vec2 folded = 1.0 - abs(mod(muv, 2.0) - 1.0);
  vec3 marble = texture2D(uMarble, folded).rgb;
  // Matches the warm key light of the hero, then cools to the room's daylight.
  marble *= mix(vec3(0.985, 0.945, 0.89), vec3(1.0), uTilt);
  marble *= mix(1.0, 0.72, uTilt) * mix(1.0, smoothstep(1.7, 0.2, muv.y), uTilt * 0.6);

  float slab = onSlab * (1.0 - uSettle) * mix(1.0, max(zone.r, 0.0), smoothstep(0.0, 0.5, uSettle));
  gl_FragColor = vec4(mix(room, marble, slab), uAlpha);
  #include <colorspace_fragment>
}`

/**
 * One room is replaced by the next as if it were being tiled: a diagonal wave of
 * large tiles turns over, each showing its piece of the new photograph.
 */
export const spacesFragment = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D uFrom, uTo;
uniform float uFromAspect, uToAspect, uAspect, uMix, uPush;
uniform vec2 uFromFocus, uToFocus, uTiles;

vec2 cover(vec2 s, float photo, vec2 focus, float zoom) {
  vec2 scale = uAspect > photo ? vec2(1.0, photo / uAspect) : vec2(uAspect / photo, 1.0);
  scale /= zoom;
  vec2 centre = clamp(focus, scale * 0.5, 1.0 - scale * 0.5);
  return centre + (s - 0.5) * scale;
}

void main() {
  vec2 grid = vUv * uTiles;
  vec2 cell = floor(grid);
  vec2 inside = fract(grid) - 0.5;
  float order = (cell.x / uTiles.x + (1.0 - cell.y / uTiles.y)) * 0.5;
  float turn = clamp(uMix * 1.9 - order * 0.9, 0.0, 1.0);
  turn = turn * turn * (3.0 - 2.0 * turn);

  float c = cos(turn * 3.14159265);
  float squash = max(abs(c), 0.0001);
  vec2 face = vec2(inside.x / squash, inside.y);
  bool shown = abs(face.x) <= 0.5;
  vec2 s = (cell + face + 0.5) / uTiles;

  vec3 a = texture2D(uFrom, cover(s, uFromAspect, uFromFocus, 1.02 + uPush * 0.08 + uMix * 0.05)).rgb;
  vec3 b = texture2D(uTo, cover(s, uToAspect, uToFocus, 1.1 - uMix * 0.08)).rgb;
  vec3 colour = c > 0.0 ? a : b;
  // A glancing highlight as each polished tile passes edge-on, and a grout line while moving.
  float moving = sin(turn * 3.14159265);
  colour *= 1.0 - 0.55 * moving;
  colour += vec3(1.0, 0.93, 0.82) * pow(moving, 6.0) * 0.3;
  vec2 edge = smoothstep(vec2(0.5), vec2(0.492), abs(vec2(face.x, inside.y)));
  float seam = mix(1.0, edge.x * edge.y, min(moving * 4.0, 1.0));
  vec3 gap = vec3(0.0085, 0.0075, 0.006);
  gl_FragColor = vec4(shown ? mix(gap, colour, seam) : gap, 1.0);
  #include <colorspace_fragment>
}`
