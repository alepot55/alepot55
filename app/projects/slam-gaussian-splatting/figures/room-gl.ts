/**
 * Paints the room in WebGL2: every Gaussian of scripts/figures/room.py is a flat square turned towards the eye, and they lie
 * over each other from the farthest to the nearest. Axes: x to the right, y down, z forward, in metres or nearly.
 */

/** where the eye stands and where it looks. `turn` goes round to the right and `tilt` down, in radians */
export interface Eye {
  x: number
  y: number
  z: number
  turn: number
  tilt: number
}

export interface Room {
  /** the places the camera of the clip went through, one for each direction it looked in, from left to right */
  stops: Eye[]
  paint(eye: Eye): void
  free(): void
}

/** Gaussians to a row of the texture, three texels each: 3,072 is a width that every device has */
const ROW = 1024
/** what the fit adds to every Gaussian, in pixels squared of its own pictures, and how wide those were */
const SOFT = 0.3
const FITTED = 480

const VERTEX = `#version 300 es
precision highp float;
precision highp int;
precision highp usampler2D;
uniform usampler2D cloud;
uniform mat3 look;
uniform vec3 eye;
uniform vec2 size;
uniform float focal;
uniform float soft;
in uint which;
out vec2 at;
flat out vec4 colour;

void main() {
  gl_Position = vec4(0.0, 0.0, 2.0, 1.0);
  ivec2 p = ivec2(int(which % ${ROW}u) * 3, int(which / ${ROW}u));
  uvec4 a = texelFetch(cloud, p, 0);
  vec3 c = look * (uintBitsToFloat(a.xyz) - eye);
  if (c.z < 0.15) return;
  colour = vec4(a.w & 255u, (a.w >> 8) & 255u, (a.w >> 16) & 255u, a.w >> 24) / 255.0;
  vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0 - 1.0;
  vec2 middle = focal * c.xy / c.z;
  vec3 u = uintBitsToFloat(texelFetch(cloud, p + ivec2(1, 0), 0).xyz), v = uintBitsToFloat(texelFetch(cloud, p + ivec2(2, 0), 0).xyz);
  // xx xy xz, yy yz zz
  mat3 s = mat3(u.x, u.y, u.z, u.y, v.x, v.y, u.z, v.y, v.z);
  // one that is beside the eye would be drawn as wide as the picture, so what is out of it leans no more than its edge does
  vec2 edge = size / focal * 0.575, lean = clamp(c.xy / c.z, -edge, edge);
  if (any(greaterThan(abs(middle) - 3.0 * sqrt(u.x + v.x + v.z) * focal / c.z, size / 2.0))) return;
  vec3 jx = vec3(1.0, 0.0, -lean.x) * look * focal / c.z, jy = vec3(0.0, 1.0, -lean.y) * look * focal / c.z;
  vec3 sx = s * jx;
  float xx = dot(jx, sx) + soft, xy = dot(jy, sx), yy = dot(jy, s * jy) + soft;
  float half_ = (xx + yy) / 2.0, r = length(vec2((xx - yy) / 2.0, xy));
  vec2 along = abs(xy) < 1e-6 ? (xx > yy ? vec2(1.0, 0.0) : vec2(0.0, 1.0)) : normalize(vec2(xy, half_ + r - xx));
  // as far as it is worth a step of the screen, and never past three sigmas, where the fit stops too
  at = corner * sqrt(clamp(2.0 * log(colour.a * 256.0), 0.0, 9.0));
  vec2 to = at.x * sqrt(half_ + r) * along + at.y * sqrt(max(half_ - r, 0.01)) * vec2(-along.y, along.x);
  vec2 clip = (middle + to) * 2.0 / size;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
}`

const FRAGMENT = `#version 300 es
precision mediump float;
in highp vec2 at;
flat in vec4 colour;
out vec4 paint;
void main() {
  highp float d = dot(at, at);
  if (d > 9.0) discard;
  float a = colour.a * exp(-0.5 * d);
  paint = vec4(colour.rgb * a, a);
}`

/** the file, as the shader reads it, and the centres apart for the order */
function unpack(file: ArrayBuffer) {
  const head = new DataView(file)
  const n = head.getUint32(0, true)
  const f = (i: number) => head.getFloat32(8 + 4 * i, true)
  const stops: Eye[] = Array.from({ length: head.getUint32(4, true) }, (_, i) => {
    const [turn, x, y, z, tilt] = [0, 1, 2, 3, 4].map((k) => f(9 + 5 * i + k))
    return { turn, x, y, z, tilt }
  })
  const from = 8 + 4 * (9 + 5 * stops.length)
  const [low, high] = [[f(0), f(1), f(2)], [f(3), f(4), f(5)]]
  const places = new Uint16Array(file, from, n * 3)
  const sizes = new Uint8Array(file, from + n * 6, n * 3)
  const turns = new Int8Array(file, from + n * 9, n * 4)
  const colours = new Uint8Array(file, from + n * 13, n * 4)
  const rows = Math.ceil(n / ROW)
  const words = new Uint32Array(rows * ROW * 3 * 4)
  const numbers = new Float32Array(words.buffer)
  const centres = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) {
    const o = i * 12
    for (let k = 0; k < 3; k++) numbers[o + k] = centres[i * 3 + k] = low[k] + (places[i * 3 + k] / 65535) * (high[k] - low[k])
    words[o + 3] = colours[i * 4] | (colours[i * 4 + 1] << 8) | (colours[i * 4 + 2] << 16) | (colours[i * 4 + 3] << 24)
    const [w, x, y, z] = turns.subarray(i * 4, i * 4 + 4)
    const q = 2 / (w * w + x * x + y * y + z * z)
    const axes = [
      [1 - q * (y * y + z * z), q * (x * y + w * z), q * (x * z - w * y)],
      [q * (x * y - w * z), 1 - q * (x * x + z * z), q * (y * z + w * x)],
      [q * (x * z + w * y), q * (y * z - w * x), 1 - q * (x * x + y * y)],
    ]
    const s = [0, 1, 2].map((k) => Math.exp(2 * (f(6) + (sizes[i * 3 + k] / 255) * (f(7) - f(6)))))
    const both = (a: number, b: number) => s[0] * axes[0][a] * axes[0][b] + s[1] * axes[1][a] * axes[1][b] + s[2] * axes[2][a] * axes[2][b]
    numbers.set([both(0, 0), both(0, 1), both(0, 2)], o + 4)
    numbers.set([both(1, 1), both(1, 2), both(2, 2)], o + 8)
  }
  return { n, rows, words, centres, stops, focal: f(8) }
}

/** null where there is no WebGL2 */
export function open(canvas: HTMLCanvasElement, file: ArrayBuffer): Room | null {
  // the picture is kept, because a change of the figure copies it: lib/fade.ts
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false, preserveDrawingBuffer: true, powerPreference: "low-power" })
  if (!gl) return null
  const { n, rows, words, centres, stops, focal } = unpack(file)

  const program = gl.createProgram()!
  for (const [kind, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(kind)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)
  const place = (name: string) => gl.getUniformLocation(program, name)
  const at = { look: place("look"), eye: place("eye"), size: place("size"), focal: place("focal"), soft: place("soft") }

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32UI, ROW * 3, rows, 0, gl.RGBA_INTEGER, gl.UNSIGNED_INT, words)

  const order = new Uint32Array(n)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, order.byteLength, gl.DYNAMIC_DRAW)
  const which = gl.getAttribLocation(program, "which")
  gl.enableVertexAttribArray(which)
  gl.vertexAttribIPointer(which, 1, gl.UNSIGNED_INT, 0, 0)
  gl.vertexAttribDivisor(which, 1)
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  gl.clearColor(0, 0, 0, 1)

  // the farthest first: each depth is one of 65,536 steps, and the steps are counted
  const STEPS = 65536
  const depths = new Float32Array(n)
  const from = new Uint32Array(STEPS + 1)
  const sort = (x: number, y: number, z: number) => {
    let near = Infinity
    let far = -Infinity
    for (let i = 0; i < n; i++) {
      const d = (depths[i] = centres[i * 3] * x + centres[i * 3 + 1] * y + centres[i * 3 + 2] * z)
      if (d < near) near = d
      if (d > far) far = d
    }
    const scale = (STEPS - 1) / (far - near)
    from.fill(0)
    for (let i = 0; i < n; i++) from[(depths[i] = ((far - depths[i]) * scale) | 0) + 1]++
    for (let i = 0; i < STEPS; i++) from[i + 1] += from[i]
    for (let i = 0; i < n; i++) order[from[depths[i]]++] = i
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, order)
  }

  let sorted = ""
  return {
    stops,
    paint(eye) {
      const { width, height } = canvas
      const [c, s, u, v] = [Math.cos(eye.turn), Math.sin(eye.turn), Math.cos(eye.tilt), Math.sin(eye.tilt)]
      // the rows of the turn: right, down, forward
      const rows = [c, 0, -s, -s * v, u, -c * v, s * u, v, c * u]
      // the order changes with the direction only
      const key = `${rows[6].toFixed(3)} ${rows[7].toFixed(3)} ${rows[8].toFixed(3)}`
      if (key !== sorted) sort(rows[6], rows[7], rows[8])
      sorted = key
      gl.viewport(0, 0, width, height)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.uniformMatrix3fv(at.look, true, rows)
      gl.uniform3f(at.eye, eye.x, eye.y, eye.z)
      gl.uniform2f(at.size, width, height)
      gl.uniform1f(at.focal, focal * width)
      gl.uniform1f(at.soft, SOFT * (width / FITTED) ** 2)
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n)
    },
    free: () => gl.getExtension("WEBGL_lose_context")?.loseContext(),
  }
}
