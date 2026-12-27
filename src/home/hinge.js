// Brings the hinge photo in the homepage hero to life. The louvres open and
// close about the hub, and the warm highlight travels along the metal.
//
// The photo stays a normal <img> underneath, so nothing is lost without WebGL.
// hinge-light.webp holds the soft light on the blades (red) and where the
// blades are (green). Dividing by it and multiplying it back, shifted, moves
// the real highlight instead of painting a new one on top.
const VERTEX = `#version 300 es
in vec2 p; out vec2 v;
void main() { v = p * .5 + .5; v.y = 1. - v.y; gl_Position = vec4(p, 0., 1.); }`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec2 v; out vec4 color;
uniform sampler2D photo, light;
uniform vec4 crop;      // offset and size of the visible part of the photo
uniform float open, shift, glow;
const vec2 SIZE = vec2(1942., 809.);
const vec2 HUB = vec2(661., 348.);
const float AXIS = -.12;
void main() {
  vec2 at = (crop.xy + v * crop.zw) * SIZE;
  vec2 d = at - HUB;
  float r = length(d);
  float a = atan(d.y, d.x) - AXIS;
  // The frame and hub stay still. Only the arms and blades turn.
  float w = smoothstep(105., 430., r) * (1. - smoothstep(.85, 1.35, abs(a)));
  float b = AXIS + a * (1. - open * w);
  vec2 uv = mix(at, HUB + r * vec2(cos(b), sin(b)), w) / SIZE;
  vec3 c = texture(photo, uv).rgb;
  vec2 here = texture(light, uv).rg;
  float moved = texture(light, uv - vec2(shift, 0.)).r;
  float k = clamp((moved + .03) / (here.r + .03), .35, 2.6);
  c *= mix(1., k, here.g);
  c *= mix(vec3(1.), vec3(1.05, 1., .93), here.g * clamp(k - 1., 0., 1.));
  color = vec4(c * glow, 1.);
}`;

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const ease = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);

const picture = (src) =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });

/** Resolves to a stop function, or to nothing if it could not start. */
export async function startHinge(canvas, photo, signal) {
  const [base, light] = await Promise.all([
    photo.decode().then(() => photo),
    picture("/studio/astra/hinge-light.webp"),
  ]);
  if (signal.aborted) return null;
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.bindAttribLocation(program, 0, "p");
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  );
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  [base, light].forEach((image, unit) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D, side, gl.MIRRORED_REPEAT);
  });
  const at = (name) => gl.getUniformLocation(program, name);
  gl.uniform1i(at("photo"), 0);
  gl.uniform1i(at("light"), 1);
  const u = Object.fromEntries(
    ["crop", "open", "shift", "glow"].map((n) => [n, at(n)]),
  );

  let rest = 0;
  // Same crop as object-fit: cover on the photo.
  const resize = () => {
    const ratio = Math.min(devicePixelRatio || 1, 1.5);
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    canvas.width = w * ratio;
    canvas.height = h * ratio;
    gl.viewport(0, 0, canvas.width, canvas.height);
    const scale = Math.max(w / 1942, h / 809);
    const part = [w / scale / 1942, h / scale / 809];
    const place = getComputedStyle(photo)
      .objectPosition.split(" ")
      .map((x) => parseFloat(x) / 100);
    const left = (1 - part[0]) * place[0];
    // The highlight sits at 72% of the photo. Bring it into narrower crops.
    rest = clamp(left + part[0] * 0.84 - 0.72, -0.3, 0);
    gl.uniform4f(u.crop, left, (1 - part[1]) * place[1], ...part);
    wake();
  };

  const born = performance.now();
  let frame = 0;
  let visible = true;
  let pointer = 0;
  let follow = 0;
  let turn = -0.32;
  const draw = (now) => {
    frame = 0;
    const t = (now - born) / 1000;
    const intro = ease(t / 2.6);
    const scroll = clamp(scrollY / (canvas.clientHeight || 1), 0, 1);
    follow += (pointer - follow) * 0.05;
    const goal =
      -0.32 * (1 - intro) + Math.sin(t * 0.35) * 0.07 * intro + scroll * 0.34;
    turn += (goal - turn) * 0.09;
    gl.uniform1f(u.open, turn);
    gl.uniform1f(
      u.shift,
      rest -
        0.3 * (1 - intro) +
        Math.sin(t * 0.42) * 0.08 * intro +
        follow * 0.11,
    );
    gl.uniform1f(u.glow, 0.25 + 0.75 * ease(t / 1.6));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    wake();
  };
  const wake = () => {
    if (!frame && visible && !document.hidden)
      frame = requestAnimationFrame(draw);
  };
  const move = (e) => {
    pointer = (e.clientX / innerWidth) * 2 - 1;
  };
  const sizes = new ResizeObserver(resize);
  sizes.observe(canvas);
  const watcher = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    wake();
  });
  watcher.observe(canvas);
  document.addEventListener("visibilitychange", wake);
  addEventListener("pointermove", move, { passive: true });
  const lost = () => {
    canvas.hidden = true;
  };
  canvas.addEventListener("webglcontextlost", lost);
  resize();
  return () => {
    visible = false;
    cancelAnimationFrame(frame);
    sizes.disconnect();
    watcher.disconnect();
    document.removeEventListener("visibilitychange", wake);
    removeEventListener("pointermove", move);
    canvas.removeEventListener("webglcontextlost", lost);
  };
}
