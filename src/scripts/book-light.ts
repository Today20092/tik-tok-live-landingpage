// The book-stand photo on /questions, lit like the welcome photo on the homepage
// (window-light.ts): the real photo is drawn by one WebGL shader, which adds a
// lamp beam from the upper right, the dust it catches, and the light it throws
// on the pages. The near cloth shifts more than the book when the eye moves.
// Positions are measured on the photo, in its own pixels.
// shortcut: the shader setup repeats window-light.ts; share it when a third photo needs it.
const fragment = `#version 300 es
precision highp float;
uniform sampler2D photo;
uniform vec2 size;
uniform vec2 focus;
uniform vec2 eye;
uniform vec3 lamp;
uniform float time;
uniform float lit;
out vec4 color;
const vec2 PHOTO = vec2(1800., 1200.);
const vec2 SOURCE = vec2(2250., -420.);
const vec2 BOOK = vec2(930., 560.);
const float HORIZON = 730.;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}
float noise(float x) {
  float i = floor(x);
  float f = smoothstep(0., 1., fract(x));
  return mix(hash(vec2(i, 3.)), hash(vec2(i + 1., 3.)), f);
}
// How much lamp light crosses a point of the picture.
float beam(vec2 p) {
  vec2 axis = normalize(BOOK - SOURCE + vec2(eye.x * 260., 0.));
  vec2 from = p - SOURCE;
  float along = dot(from, axis);
  float across = abs(dot(from, vec2(-axis.y, axis.x)));
  float width = 90. + along * .34;
  float cone = smoothstep(width, width * .15, across) * smoothstep(300., 900., along);
  // Shafts: the lamp shines through a carved screen.
  float angle = atan(from.y, from.x);
  float shafts = .55 + .45 * noise(angle * 140.) * noise(angle * 47. + 9.);
  return cone * shafts * smoothstep(3400., 1500., along);
}
float dust(vec2 p, float seed, float scale) {
  vec2 grid = p / scale + vec2(time * .05, time * -.03) + seed;
  vec2 cell = floor(grid);
  vec2 spot = .2 + .6 * vec2(hash(cell + seed), hash(cell - seed));
  float mote = smoothstep(.05 + .07 * hash(cell * 1.7), 0., distance(fract(grid), spot));
  return mote * mote * step(.72, hash(cell + 9.));
}
void main() {
  // The photo covers the box, as object-fit: cover would place it.
  float scale = max(size.x / PHOTO.x, size.y / PHOTO.y) * 1.06;
  vec2 seen = size / scale;
  vec2 pixel = (PHOTO - seen) * focus + vec2(gl_FragCoord.x, size.y - gl_FragCoord.y) / scale;
  // The floor comes toward the eye below the horizon, so it shifts further.
  float near = .45 + 1.5 * smoothstep(HORIZON, PHOTO.y, pixel.y);
  vec2 at = pixel - eye * vec2(26., 10.) * near;
  vec3 picture = texture(photo, at / PHOTO).rgb;
  float light = beam(at) * lit;
  // The lamp warms what it reaches and hangs in the air before the dark.
  vec3 shade = picture * (.86 + light * .6 * mix(vec3(1.), lamp, .7));
  shade += lamp * light * .07;
  shade += lamp * light * (dust(at, 3., 34.) + dust(at, 11., 58.)) * .8;
  color = vec4(shade, 1.);
}`;
const vertex = `#version 300 es
void main() {
  vec2 corner = vec2(gl_VertexID == 1 ? 3 : -1, gl_VertexID == 2 ? 3 : -1);
  gl_Position = vec4(corner, 0., 1.);
}`;

/** A design token as linear-ish RGB, whatever notation the token file uses. */
function token(name: string) {
  const probe = document.createElement('canvas').getContext('2d')!;
  probe.fillStyle = getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim();
  probe.fillRect(0, 0, 1, 1);
  const [r, g, b] = probe.getImageData(0, 0, 1, 1).data;
  return [r / 255, g / 255, b / 255] as const;
}

/** Draws over the photo in `box`, which stays as it is when WebGL is missing. */
export async function bookLight(box: HTMLElement) {
  const image = box.querySelector('img');
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2', { antialias: false });
  if (!image || !gl) return;
  await image.decode();
  const picture = await createImageBitmap(image);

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
  gl.useProgram(program);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);
  picture.close();
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  // The same part of the photo the page's CSS keeps (object-position).
  const [focusX, focusY] = getComputedStyle(image)
    .objectPosition.split(' ')
    .map((part) => parseFloat(part) / 100);
  gl.uniform2f(uniform('focus'), focusX, focusY);
  gl.uniform3f(uniform('lamp'), ...token('--lamp'));
  const [sizeAt, eyeAt, timeAt, litAt] = ['size', 'eye', 'time', 'lit'].map(
    uniform
  );

  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const eye = { x: 0, y: 0 };
  const pointer = { x: 0, y: 0 };
  const started = performance.now();
  let time = 0;
  let before = started;
  let running = 0;
  let visible = true;
  // Moves for five seconds after the visitor does, then rests.
  let restAt = started + 5000;

  const draw = (now: number) => {
    running = 0;
    const step = Math.min((now - before) / 1000, 0.05);
    before = now;
    time += step * Math.min(Math.max((restAt - now) / 2000, 0), 1);
    const scrolled = Math.min(Math.max(scrollY / innerHeight, 0), 1);
    const follow = still ? 1 : 1 - Math.exp(-step * 3.5);
    eye.x += (pointer.x + scrolled * 0.6 - eye.x) * follow;
    eye.y += (pointer.y - scrolled * 0.8 - eye.y) * follow;
    // The lamp comes up once, as the page arrives.
    const rise = still ? 1 : Math.min((now - started) / 2200, 1);
    gl.uniform2f(sizeAt, canvas.width, canvas.height);
    gl.uniform2f(eyeAt, eye.x, eye.y);
    gl.uniform1f(timeAt, time);
    gl.uniform1f(litAt, 1 - Math.pow(1 - rise, 3));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!still && visible && now < restAt)
      running = requestAnimationFrame(draw);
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
  if (!still) {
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
  }
  canvas.addEventListener('webglcontextlost', () => canvas.remove());
  box.append(canvas);
}
