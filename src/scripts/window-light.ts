// The welcome photo in three dimensions. The photo is projected from its own
// viewpoint onto a wall and a floor, so moving the eye gives real depth, and
// light is marched from the window through the air to the floor.
// Distances are in eye heights; pixel positions are measured on the photo.
const fragment = `#version 300 es
precision highp float;
uniform sampler2D photo;
uniform vec2 size;
uniform vec3 eye;
uniform float time;
uniform float detail;
out vec4 color;
const vec2 PHOTO = vec2(1500., 2265.);
const vec2 HORIZON = vec2(690., 640.);
const float FOCAL = 1342.;
const float WALL = 2.2;
const vec3 LIGHT = vec3(.05, -.98, 1.);

vec2 seen(vec3 p) {
  return (HORIZON + FOCAL * vec2(p.x, -p.y) / -p.z) / PHOTO;
}
float inside(vec2 uv, vec2 low, vec2 high) {
  vec2 edge = smoothstep(low, low + .03, uv) * smoothstep(high, high - .03, uv);
  return edge.x * edge.y;
}
// What a point in the room receives through the window.
vec3 beam(vec3 p, float blur) {
  vec3 source = p - LIGHT * (p.z + WALL);
  vec2 uv = seen(vec3(source.xy, -WALL));
  // Softer the further the light has travelled.
  vec2 soft = vec2(.004) + .02 * (p.z + WALL);
  vec2 edge = smoothstep(vec2(.3, .03) - soft, vec2(.3, .03) + soft, uv) *
    smoothstep(vec2(.622, .515) + soft, vec2(.622, .515) - soft, uv);
  return textureLod(photo, uv, blur).rgb * edge.x * edge.y;
}
float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}
vec3 dust(vec3 p, float seed) {
  vec2 grid = p.xy * 16. + vec2(time * .12, time * -.07) + seed;
  vec2 cell = floor(grid);
  vec2 spot = .2 + .6 * vec2(hash(cell + seed), hash(cell - seed));
  float size = .06 + .12 * hash(cell * 1.7);
  float mote = smoothstep(size, 0., distance(fract(grid), spot));
  return beam(p, 2.) * mote * mote * .7 * step(.7, hash(cell + 9.));
}
void main() {
  vec2 pixel = gl_FragCoord.xy / size * PHOTO;
  pixel.y = PHOTO.y - pixel.y;
  // Turns with the move, so the window stays put and the room swings.
  vec3 ray = vec3((pixel - HORIZON) * vec2(1., -1.) / FOCAL - eye.xy / WALL, -1.);
  float wall = WALL + eye.z;
  float ground = ray.y < 0. ? (1. + eye.y) / -ray.y : 1e4;
  float hit = min(wall, ground);
  vec3 p = eye + ray * hit;
  vec2 uv = seen(p);
  // One level of detail: the automatic one jumps where wall meets floor.
  vec3 light = textureLod(photo, uv, detail).rgb * inside(uv, vec2(0.), vec2(1.));
  // The carved screen has thickness: its bars cover more of each opening.
  if (wall < ground) for (float i = 1.; i < 4.; i++) {
    vec2 deeper = seen(vec3(p.xy - eye.xy * .03 * i, -WALL));
    light *= smoothstep(.02, .3, textureLod(photo, deeper, detail).r);
  }
  float jitter = hash(gl_FragCoord.xy);
  vec3 air = vec3(0.);
  for (float i = 0.; i < 14.; i++) {
    vec3 q = eye + ray * hit * (i + jitter) / 14.;
    air += beam(q, 3.5) * exp(-1.1 * (q.z + WALL));
  }
  light += air * hit * .071;
  light += dust(eye + ray * hit * .45, 3.) + dust(eye + ray * hit * .7, 11.);
  color = vec4(light, 1.);
}`;
const vertex = `#version 300 es
void main() {
  vec2 corner = vec2(gl_VertexID == 1 ? 3 : -1, gl_VertexID == 2 ? 3 : -1);
  gl_Position = vec4(corner, 0., 1.);
}`;

/** Draws over the photo, which stays as it is when WebGL is missing. */
export async function windowLight(box: HTMLElement) {
  const image = box.querySelector('img');
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2', { antialias: false });
  if (!image || !gl) return;
  await image.decode();
  // Decodes off the main thread, so the page keeps scrolling meanwhile.
  const picture = await createImageBitmap(image);
  // Yield between decode, shader link, and texture upload to avoid a long frame.
  const yieldFrame = () => new Promise<void>((resolve) => setTimeout(resolve, 0));
  await yieldFrame();

  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    picture.close();
    return;
  }
  await yieldFrame();
  gl.useProgram(program);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);
  const photoHeight = picture.height;
  picture.close();
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const [sizeAt, eyeAt, timeAt, detailAt] = [
    'size',
    'eye',
    'time',
    'detail',
  ].map(uniform);

  const eye = { x: 0, y: 0, z: 0 };
  const pointer = { x: 0, y: 0 };
  let time = 0;
  let before = 0;
  let running = 0;
  let visible = true;
  // Moves for five seconds after the visitor does, then rests: no endless
  // motion beside the text, and no battery use while reading.
  let restAt = performance.now() + 5000;

  const draw = (now: number) => {
    running = 0;
    const step = Math.min((now - before) / 1000, 0.05);
    before = now;
    const energy = Math.min(Math.max((restAt - now) / 2000, 0), 1);
    time += step * energy;
    const scrolled = Math.min(Math.max(scrollY / innerHeight, 0), 1);
    const follow = 1 - Math.exp(-step * 3.5);
    eye.x += (pointer.x * 0.2 + Math.sin(time * 0.5) * 0.07 - eye.x) * follow;
    eye.y += (pointer.y * 0.08 + scrolled * 0.3 - eye.y) * follow;
    eye.z += (scrolled * -0.45 - eye.z) * follow;
    gl.uniform2f(sizeAt, canvas.width, canvas.height);
    gl.uniform3f(eyeAt, eye.x, eye.y, eye.z);
    gl.uniform1f(timeAt, time);
    gl.uniform1f(detailAt, Math.max(Math.log2(photoHeight / canvas.height), 0));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (visible && now < restAt) running = requestAnimationFrame(draw);
  };
  const wake = () => {
    restAt = performance.now() + 5000;
    if (running || !visible) return;
    before = performance.now();
    running = requestAnimationFrame(draw);
  };

  new ResizeObserver(() => {
    const scale = Math.min(devicePixelRatio, 1.5);
    canvas.width = Math.round(box.clientWidth * scale);
    canvas.height = Math.round(box.clientHeight * scale);
    gl.viewport(0, 0, canvas.width, canvas.height);
    wake();
  }).observe(box);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) wake();
  }).observe(box);
  addEventListener('scroll', wake, { passive: true });
  addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType !== 'mouse') return;
      pointer.x = (event.clientX / innerWidth) * 2 - 1;
      pointer.y = 1 - (event.clientY / innerHeight) * 2;
      wake();
    },
    { passive: true }
  );
  canvas.addEventListener('webglcontextlost', () => canvas.remove());
  box.append(canvas);
}
