// One-off GPU bakes: ground heights (read back for the physics), normals + sun shadow + sky visibility, snow and rock detail tiles.
import * as THREE from '../vendor/three.module.min.js';
import { NR, NC, HC, D0, TROWS, courseTable, uOf, nOf, cxAt, clamp } from './course.js';
import { NOISE, GROUND } from './glsl.js';
export const GL3 = THREE.GLSL3;
const VS = 'out vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }';
const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false; scene.add(quad);
export const fsMat = (frag, uniforms = {}, o = {}) => new THREE.ShaderMaterial({ glslVersion: GL3, vertexShader: VS, fragmentShader: 'precision highp float; precision highp int; in vec2 vUv; layout(location=0) out vec4 o;\n' + frag, uniforms, depthTest: false, depthWrite: false, ...o });
export function pass(r, mat, target) { quad.material = mat; r.setRenderTarget(target); r.render(scene, cam); }
const idle = () => new Promise(res => setTimeout(res, 0));

export async function bake(r, sunDir, progress, rockPhoto) {
  const tCourse = new THREE.DataTexture(courseTable(), NR, TROWS, THREE.RGBAFormat, THREE.FloatType); tCourse.needsUpdate = true;
  const gl = r.getContext(), out = { tCourse };
  const strips = async (mat, rt, n, label) => {
    const auto = r.autoClear; r.autoClear = false; rt.scissorTest = true;
    for (let k = 0; k < n; k++) {
      const a = Math.floor(rt.height * k / n), b = Math.floor(rt.height * (k + 1) / n); rt.scissor.set(0, a, rt.width, b - a);
      pass(r, mat, rt); gl.flush(); progress?.(label, (k + 1) / n); if (k % 2) await idle();
    }
    rt.scissorTest = false; r.autoClear = auto;
  };
  // heights
  const hRT = new THREE.WebGLRenderTarget(NC, NR, { type: THREE.FloatType, format: THREE.RedFormat, internalFormat: 'R32F', minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false });
  await strips(fsMat(NOISE + GROUND + `void main(){ float n=floor(gl_FragCoord.x)-${HC}.,d=floor(gl_FragCoord.y)+(${D0}.); float u=uOf(n); float sp=max(1.,abs(uOf(abs(n)+1.)-abs(u))); o=vec4(ground(vec2(crow(d,0).x+u,-d),sp),0.,0.,1.); }`, { tCourse: { value: tCourse } }), hRT, 12, 'Raising the mountain');
  const heights = new Float32Array(NR * NC), rows = 512, buf = new Float32Array(NC * rows * 4);
  r.setRenderTarget(hRT);
  for (let y = 0; y < NR; y += rows) { const k = Math.min(rows, NR - y); gl.readPixels(0, y, NC, k, gl.RGBA, gl.FLOAT, buf); for (let i = 0, q = y * NC; i < k * NC; i++) heights[q + i] = buf[i * 4]; }
  out.tHeight = hRT.texture; out.heights = heights;
  // surface: normal xz, sun visibility, sky visibility
  const nRT = new THREE.WebGLRenderTarget(NC * 2 - 1, NR, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, depthBuffer: false, anisotropy: 8 });
  await strips(fsMat(NOISE + GROUND + `uniform sampler2D tH; uniform vec3 S;
    float H(vec2 p){ float d=-p.y,r=clamp(d-(${D0}.),0.,${NR - 1}.-.001),n=clamp(nOf(p.x-crow(d,0).x)+${HC}.,0.,${NC - 1}.-.001); ivec2 i=ivec2(int(n),int(r)); vec2 f=fract(vec2(n,r));
      return mix(mix(texelFetch(tH,i,0).x,texelFetch(tH,i+ivec2(1,0),0).x,f.x),mix(texelFetch(tH,i+ivec2(0,1),0).x,texelFetch(tH,i+ivec2(1,1),0).x,f.x),f.y); }
    void main(){ float n=floor(gl_FragCoord.x)*.5-${HC}.,d=floor(gl_FragCoord.y)+(${D0}.); float u=uOf(n),sp=max(.5,abs(uOf(abs(n)+.5)-abs(u))); vec2 p=vec2(crow(d,0).x+u,-d);
      float e=max(.6,sp*.7); float hx=ground(p+vec2(e,0),sp)-ground(p-vec2(e,0),sp),hz=ground(p+vec2(0,e),sp)-ground(p-vec2(0,e),sp); vec3 N=normalize(vec3(-hx,2.*e,-hz));
      float h=H(p),sh=1.; float jt=h21(ivec2(gl_FragCoord.xy)); float t=1.5+jt; vec2 sd=normalize(S.xz); float tn=S.y/length(S.xz);
      for(int i=0;i<72;i++){ float y=h+.25+t*tn; float q=H(p+sd*t); sh=min(sh,.5+(y-q)/(.8+t*.030)); if(sh<0.||t>2600.) break; t+=1.+t*.075; }
      sh=clamp(sh,0.,1.); sh=sh*sh*(3.-2.*sh);
      float ao=0.; for(int k=0;k<10;k++){ float a=(float(k)+jt)*.6283185; vec2 D=vec2(cos(a),sin(a)); float m=0.,s=2.; for(int i=0;i<9;i++){ m=max(m,(H(p+D*s)-h-.1)/s); s*=2.05; } ao+=1.-m/sqrt(1.+m*m); } ao/=10.;
      o=vec4(N.x,N.z,sh,ao); }`, { tCourse: { value: tCourse }, tH: { value: hRT.texture }, S: { value: sunDir } }), nRT, 24, 'Setting the evening sun');
  out.tSurf = nRT.texture;
  // tiling snow detail: slope xy, height, crust
  const tile = (size, frag, u = {}) => { const t = new THREE.WebGLRenderTarget(size, size, { type: THREE.HalfFloatType, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, generateMipmaps: true, depthBuffer: false, anisotropy: 8 }); pass(r, fsMat(NOISE + frag, u), t); return t.texture; };
  out.tSnow = tile(1024, `
    float hs(vec2 p){ float w=pn(p*4.,4)*.5+pn(p*9.+3.,9)*.25; float s=0.,a=.5; vec2 q=vec2(p.x+w*.10,p.y); // wind ripples run across the slope, broken up by warping
      s+=.55*pow(1.-abs(pn(vec2(q.x*6.,q.y*22.+w*3.),22*3)),3.)*0.; float r=pn(vec2(q.x*5.,q.y*5.),5); s+=r*.8; s+=.42*pn(q*13.,13); s+=.25*pn(q*31.,31)+.16*pn(q*67.,67)+.10*pn(q*131.,131)+.075*pn(q*257.,257); return s; }
    void main(){ float e=1./1024.; float h=hs(vUv); o=vec4((hs(vUv+vec2(e,0.))-hs(vUv-vec2(e,0.)))/(2.*e),(hs(vUv+vec2(0.,e))-hs(vUv-vec2(0.,e)))/(2.*e),h,.5+.5*pn(vUv*17.+4.,17)); }`);
  out.tRock = tile(1024, `
    uniform sampler2D tP; float rs(vec2 p){ float s=0.,w=0.; for(int i=0;i<5;i++){ float l=dot(textureLod(tP,p,float(i)).rgb,vec3(.33,.45,.22)),k=float(i)*.55+.5; s+=l*k; w+=k; } return clamp((s/w-.12)*1.5,0.,1.2); }
    void main(){ vec2 q=vUv; float e=1./1024.; float h=rs(q); o=vec4((rs(q+vec2(e,0.))-rs(q-vec2(e,0.)))/(2.*e)*.5,(rs(q+vec2(0.,e))-rs(q-vec2(0.,e)))/(2.*e)*.5,h,.5+.5*pn(q*9.,9)); }`, { tP: { value: rockPhoto } });
  r.setRenderTarget(null);

  // CPU-side ground lookups, matching the drawn mesh
  const hAtRow = (row, n) => { const i = n | 0, q = row * NC + i; return heights[q] + (heights[q + 1] - heights[q]) * (n - i); };
  out.height = (x, z) => { const f = clamp(-z - D0, 0, NR - 1.001), i = f | 0, k = f - i, n = clamp(nOf(x - cxAt(-z)) + HC, 0, NC - 1.001); return hAtRow(i, n) * (1 - k) + hAtRow(i + 1, n) * k; };
  out.normal = (x, z, v = new THREE.Vector3(), e = .7) => v.set(out.height(x - e, z) - out.height(x + e, z), 2 * e, out.height(x, z - e) - out.height(x, z + e)).normalize();
  const sl = Math.hypot(sunDir.x, sunDir.z), sx = sunDir.x / sl, sz = sunDir.z / sl, tn = sunDir.y / sl;
  out.sunAt = (x, y, z) => { let s = 1; for (let t = 2; t < 2200; t += 1 + t * .1) { s = Math.min(s, .5 + (y + t * tn - out.height(x + sx * t, z + sz * t)) / (.8 + t * .03)); if (s < 0) return 0; } return clamp(s, 0, 1); };
  return out;
}
