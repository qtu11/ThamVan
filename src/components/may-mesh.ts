// Model coordinates follow the original Thám Văn studio rig. +Y down, +Z towards the viewer.
// Use one indexed buffer per primitive. Joints change transforms, never vertex buffers.
const { sin, cos, PI } = Math;
export type Frame = Float32Array;
export const identity = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
export function joint(p: Frame, x: number, y: number, z: number, yaw = 0, pitch = 0, roll = 0) {
  const a = cos(yaw),
    b = sin(yaw),
    c = cos(pitch),
    d = sin(pitch),
    e = cos(roll),
    f = sin(roll);
  const out = new Float32Array(16);
  for (let i = 0; i < 3; i++) {
    const u = p[i] * a - p[i + 8] * b,
      w = p[i] * b + p[i + 8] * a;
    const v = p[i + 4] * c + w * d;
    out[i] = u * e + v * f;
    out[i + 4] = -u * f + v * e;
    out[i + 8] = w * c - p[i + 4] * d;
    out[i + 12] = p[i + 12] + p[i] * x + p[i + 4] * y + p[i + 8] * z;
  }
  out[15] = 1;
  return out;
}

type Vertex = [number, number, number, number, number, number];
type Surface = (a: number, v: number) => Vertex;
const vertex = `#version 300 es
layout(location=0) in vec3 pos;
layout(location=1) in vec3 normal;
layout(location=2) in vec2 uv;
uniform mat4 model;
uniform vec3 scale;
uniform vec2 camera;
out vec3 n;
out vec3 local;
out vec2 tex;
void main(){
  vec3 p=(model*vec4(pos*scale,1.)).xyz;
  gl_Position=vec4(p.xy*camera,-p.z/1100.,1.);
  n=mat3(model)*(normal/scale);
  local=pos; tex=uv;
}`;
const fragment = `#version 300 es
precision highp float;
in vec3 n;
in vec2 tex;
in vec3 local;
out vec4 pixel;
uniform vec3 color;
uniform vec3 blush;
uniform vec3 face;
uniform int kind;
uniform sampler2D silk;
float oval(vec2 q,vec2 radii){
  float r=length(q/radii);
  return 1.-smoothstep(.94,1.06,r);
}
void main(){
  vec3 N=normalize(n);
  vec3 base=color;
  float ao=1.;
  if(kind==1){
    float angle=atan(local.x,local.z);
    if(abs(angle)<1.45){
      vec4 robe=texture(silk,vec2(.5+.51*sin(angle),tex.y));
      base=mix(color,robe.rgb,robe.a);
    }
    ao=.76+.24*smoothstep(.0,.28,tex.y);
  }else if(kind==2){
    float strand=fract(tex.x*42.);
    base*=.94+.06*smoothstep(.0,.07,strand)+.02*sin(tex.y*310.)+.018*sin(tex.x*1213.);
    if(!gl_FrontFacing)base=mix(vec3(.34,.16,.065),vec3(.86,.58,.31),tex.y);
  }else if(kind==3){
    ao=1.-.29*exp(-pow(abs(local.y+.44)*3.5,2.));
    if(local.z>.15){
      vec2 q=local.xy;
      vec3 ink=vec3(.134,.071,.07);
      vec2 eye=vec2(abs(q.x-face.y)-.425,q.y-.05);
      float bright=step(1.5,face.z);
      float closed=max(step(.85,face.x),bright);
      vec2 cheek=vec2(abs(q.x)-.595,q.y-.31);
      base=mix(base,blush,.52*exp(-dot(cheek,cheek*vec2(37.,90.))));
      if(closed>.5){
        float line=eye.y+.055-3.7*eye.x*eye.x;
        if(face.z==5.)line=eye.y-.04+2.8*eye.x*eye.x;
        base=mix(base,ink,oval(vec2(eye.x,line),vec2(.15,.038)));
      }else{
        vec2 pt=eye/vec2(1.,max(.13,1.-face.x));
        base=mix(base,ink,oval(pt,vec2(.122,.215)));
        base=mix(base,vec3(1.,.97,.9),oval(pt+vec2(.028,.081),vec2(.026,.033)));
        base=mix(base,vec3(.65,.47,.35),oval(pt-vec2(.042,.095),vec2(.016,.02)));
      }
      if(face.z==3.){
        vec2 m=q-vec2(0.,.345);
        base=mix(base,ink,oval(m,vec2(.128,.112)));
        base=mix(base,vec3(.95,.4,.33),oval(m-vec2(0.,.048),vec2(.089,.049)));
      }else if(face.z!=5.){
        base=mix(base,ink,oval(vec2(q.x,q.y-.345+3.2*q.x*q.x),vec2(.108,.019)));
      }
    }
  }
  float key=dot(N,normalize(vec3(-.48,-.62,.65)));
  float glow=pow(1.-abs(N.z),3.);
  float spec=pow(max(dot(N,normalize(vec3(-.32,-.38,.88))),0.),20.);
  vec3 light=vec3(.75,.715,.69)+.30*key+vec3(.06,.07,.08)*max(N.x,0.);
  pixel=vec4(ao*(base*light+.045*spec+.115*glow),1.);
}`;

export function createStudio(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    antialias: true,
    powerPreference: 'low-power',
    preserveDrawingBuffer: true,
  });
  if (!gl) return;
  const program = gl.createProgram()!;
  for (const [kind, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(kind)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      const info = gl.getShaderInfoLog(shader);
      gl.deleteShader(shader);
      gl.deleteProgram(program);
      throw Error(info || 'Shader unavailable');
    }
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return;
  }
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const m = uniform('model'),
    scale = uniform('scale'),
    tint = uniform('color'),
    kind = uniform('kind'),
    camera = uniform('camera'),
    face = uniform('face'),
    blush = uniform('blush');
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  const arrays: WebGLVertexArrayObject[] = [],
    buffers: WebGLBuffer[] = [];
  const mesh = (cols: number, rows: number, surface: Surface) => {
    const vertices: number[] = [],
      indices: number[] = [];
    for (let j = 0; j <= rows; j++)
      for (let i = 0; i <= cols; i++) {
        const u = i / cols,
          v = j / rows,
          a = (u - 0.5) * 2 * PI;
        vertices.push(...surface(a, v), u, v);
        if (!i || !j) continue;
        const k = j * (cols + 1) + i;
        indices.push(k - cols - 2, k, k - cols - 1, k - cols - 2, k - 1, k);
      }
    const vao = gl.createVertexArray()!,
      vbo = gl.createBuffer()!,
      ibo = gl.createBuffer()!;
    arrays.push(vao);
    buffers.push(vbo, ibo);
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
    for (let i = 0; i < 3; i++) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, i === 2 ? 2 : 3, gl.FLOAT, false, 32, i * 12);
    }
    return { vao, count: indices.length };
  };
  const sphere = mesh(36, 22, (a, v) => {
    const b = PI * (v - 0.5),
      x = sin(a) * cos(b),
      y = sin(b),
      z = cos(a) * cos(b);
    return [x, y, z, x, y, z];
  });
  const cone = mesh(72, 14, (a, v) => [
    sin(a) * v ** 0.88,
    v,
    cos(a) * v ** 0.88,
    sin(a),
    -0.88,
    cos(a),
  ]);
  const tunic = mesh(48, 16, (a, v) => {
    const r = 0.61 + 0.25 * v + 0.14 * v * v;
    return [r * sin(a), v, r * cos(a), sin(a), -0.25 - 0.28 * v, cos(a)];
  });
  const ring = mesh(64, 10, (a, v) => {
    const b = v * PI * 2,
      r = 1 + 0.035 * cos(b);
    return [r * sin(a), sin(b), r * cos(a), sin(a) * cos(b), 0.035 * sin(b), cos(a) * cos(b)];
  });
  const cylinder = mesh(32, 5, (a, v) => {
    const r = v === 0 || v === 1 ? 0 : 1,
      y = v < 0.4 ? -1 : v > 0.6 ? 1 : 10 * (v - 0.5) * 0.93;
    return [
      sin(a) * r,
      y,
      r * cos(a),
      v < 0.4 || v > 0.6 ? 0 : sin(a),
      v < 0.4 ? -1 : v > 0.6 ? 1 : 0,
      v < 0.4 || v > 0.6 ? 0 : cos(a),
    ];
  });
  const star = mesh(10, 1, (a, v) => {
    const radius = v * (Math.round((a * 5) / PI) % 2 === 0 ? 1 : 0.382);
    return [sin(a) * radius, -cos(a) * radius, 0, 0, 0, 1];
  });
  const block = mesh(4, 5, (a, v) => {
    const r = v === 0 || v === 1 ? 0 : Math.SQRT2,
      b = a + PI / 4;
    return [
      sin(b) * r,
      v < 0.4 ? -1 : v > 0.6 ? 1 : (v - 0.5) * 9,
      cos(b) * r,
      sin(b),
      v < 0.4 ? -1 : v > 0.6 ? 1 : 0,
      cos(b),
    ];
  });
  function paint(
    geo: typeof sphere,
    frame: Frame,
    x: number,
    y: number,
    z: number,
    color: number,
    material = 0,
  ) {
    gl!.bindVertexArray(geo.vao);
    gl!.uniformMatrix4fv(m, false, frame);
    gl!.uniform3f(scale, x, y, z);
    gl!.uniform1i(kind, material);
    gl!.uniform3f(tint, (color >> 16) / 255, ((color >> 8) & 255) / 255, (color & 255) / 255);
    gl!.drawElements(gl!.TRIANGLES, geo.count, gl!.UNSIGNED_SHORT, 0);
  }
  return {
    begin(blink: number, gaze: number, expression: number, cheek: number) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform2f(camera, canvas.height / (715 * canvas.width), -1 / 715);
      gl.uniform3f(face, blink, gaze, expression);
      gl.uniform3f(blush, (cheek >> 16) / 255, ((cheek >> 8) & 255) / 255, (cheek & 255) / 255);
    },
    dress(img: HTMLImageElement) {
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.generateMipmap(gl.TEXTURE_2D);
    },
    dispose() {
      arrays.forEach((v) => gl.deleteVertexArray(v));
      buffers.forEach((v) => gl.deleteBuffer(v));
      gl.deleteTexture(texture);
      gl.deleteProgram(program);
    },
    paint,
    sphere,
    cone,
    tunic,
    ring,
    cylinder,
    block,
    star,
  };
}
export type Studio = NonNullable<ReturnType<typeof createStudio>>;
