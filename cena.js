/* Cena 3D do currículo: a câmera segue a energia da rua até os dados, conforme a rolagem. */
{
const tela = document.getElementById('cena'), viagem = document.getElementById('viagem');
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const T = window.THREE;
let R;
try { R = new T.WebGLRenderer({ canvas: tela, antialias: true, powerPreference: 'high-performance' }); } catch (e) { document.documentElement.classList.add('sem3d'); }
if (R) {
const V = (x, y, z) => new T.Vector3(x, y, z);
const COR = { sol: 0xff5a36, ouro: 0xffb52e, lilas: 0xb79cf0, chao: 0x24103a, nevoa: 0x3a1a55 };
let semente = 7; const ale = (a = 0, b = 1) => { semente = (semente * 16807) % 2147483647; return a + (b - a) * (semente / 2147483647); };
const cena = new T.Scene(); cena.fog = new T.FogExp2(COR.nevoa, .0062);
const cam = new T.PerspectiveCamera(52, 1, .3, 1200);
const geral = new T.HemisphereLight(0x8a6bd0, 0x1a0a2b, .5); cena.add(geral);
const tempo = { value: 0 };
const RUIDO = 'float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float ru(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*ru(p);p=p*2.03+17.;a*=.5;}return v;}';
const PV = 'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const poente = new T.DirectionalLight(0xff7a45, 1.5); poente.position.set(-20, 30, -120); cena.add(poente);
const frente = new T.DirectionalLight(0xb9a2ff, .5); frente.position.set(40, 50, 90); cena.add(frente);

/* brilho: um ponto macio, somado à imagem */
const pintar = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return new T.CanvasTexture(c); };
const halo = pintar(128, 128, (g, w) => { const d = g.createRadialGradient(64, 64, 0, 64, 64, 64); d.addColorStop(0, 'rgba(255,255,255,1)'); d.addColorStop(.18, 'rgba(255,255,255,.55)'); d.addColorStop(.5, 'rgba(255,255,255,.12)'); d.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = d; g.fillRect(0, 0, w, w); });
const brilho = (cor, tam, op = 1) => { const s = new T.Sprite(new T.SpriteMaterial({ map: halo, color: cor, transparent: true, opacity: op, blending: T.AdditiveBlending, depthWrite: false, fog: false })); s.scale.setScalar(tam); return s; };
const fosco = (cor, mais = {}) => new T.MeshStandardMaterial({ color: cor, roughness: .85, flatShading: true, ...mais });

/* céu, sol e estrelas acompanham a câmera */
const ceu = new T.Group(); cena.add(ceu);
const domo = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { t: tempo, a: { value: new T.Color(.045, .015, .10) }, b: { value: new T.Color(.21, .08, .35) }, c: { value: new T.Color(.86, .25, .24) }, d: { value: new T.Color(1, .62, .25) }, fl: { value: 0 } },
  vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'uniform float t,fl;uniform vec3 a,b,c,d;varying vec3 p;' + RUIDO + 'void main(){vec3 n=normalize(p);float h=n.y;float m=max(dot(n,vec3(0.,.05,-1.)),0.),s=pow(m,3.);vec3 k=mix(b,a,smoothstep(.05,.55,h));k=mix(k,mix(b,c,s),1.-smoothstep(-.02,.28,h));k=mix(k,d,s*s*(1.-smoothstep(0.,.15,h))*.8);if(h>.015){vec2 v=n.xz/(h+.12);float f=fb(v*1.15+vec2(t*.012,t*.004)),g=fb(v*1.15+vec2(t*.012,t*.004+.22));float o=smoothstep(.5,.86,f)*smoothstep(.015,.12,h)*(1.-smoothstep(.42,.8,h));float l=clamp((f-g)*3.2+.45,0.,1.);vec3 q=mix(a*1.6+b*.25,mix(b*1.7+vec3(.08,.05,.1),c*1.15+vec3(0.,.1,.08),s),l)+vec3(.55,.5,.8)*fl*(l+.2);k=mix(k,q,o*.62);k+=d*o*pow(m,14.)*.45;}k+=vec3(.32,.2,.5)*pow(fb(vec2(n.x*3.+n.y*4.,n.z*2.)),3.)*smoothstep(.3,.8,h);gl_FragColor=vec4(k+vec3(.20,.16,.34)*fl,1.);}' });
ceu.add(new T.Mesh(new T.SphereGeometry(700, 48, 32), domo));
const discoSol = new T.Mesh(new T.CircleGeometry(46, 48), new T.MeshBasicMaterial({ color: 0xffc56b, fog: false })); discoSol.position.set(0, 34, -640); ceu.add(discoSol);
const fulgor = brilho(0xffa060, 1, .5); fulgor.scale.set(620, 26, 1); fulgor.position.set(0, 34, -628); ceu.add(fulgor);
/* o céu também ilumina metais e vidros */
{ const so = new T.Scene(); so.add(new T.Mesh(new T.SphereGeometry(100, 32, 16), domo)); const bola = new T.Mesh(new T.CircleGeometry(9, 24), new T.MeshBasicMaterial({ color: 0xffd08a })); bola.position.set(0, 9, -90); so.add(bola); const pm = new T.PMREMGenerator(R); const cubo = new T.WebGLCubeRenderTarget(128), cc = new T.CubeCamera(.1, 300, cubo); cc.update(R, so); cena.environment = pm.fromCubemap(cubo.texture).texture; pm.dispose(); }
const auraSol = brilho(0xff7a3c, 330, .6); auraSol.position.set(0, 34, -630); ceu.add(auraSol);
/* a lua aparece na cidade e some antes do amanhecer */
const lua = new T.Mesh(new T.CircleGeometry(21, 40), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { e: { value: 0 } }, vertexShader: PV, fragmentShader: 'uniform float e;varying vec2 q;' + RUIDO + 'void main(){float v=fb(q*5.+3.);gl_FragColor=vec4(mix(vec3(.72,.74,.92),vec3(1.,.98,.94),smoothstep(.3,.65,v)),e);}' })); lua.position.set(80, 205, -575); lua.lookAt(0, 0, 0); ceu.add(lua);
const auraLua = brilho(0x8fa0ff, 210, 0); auraLua.position.set(80, 205, -570); ceu.add(auraLua);
let estrelas;
{ const p = []; for (let i = 0; i < 1100; i++) { const a = ale(0, 6.283), y = ale(.16, 1), r = Math.sqrt(1 - y * y); p.push(Math.cos(a) * r * 660, y * 660, Math.sin(a) * r * 660); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  estrelas = new T.Points(g, new T.PointsMaterial({ color: 0xe9dcff, size: 2.1, sizeAttenuation: false, fog: false, transparent: true, opacity: .8 })); ceu.add(estrelas); }

/* terreno: vale plano no meio, morros dos lados */
{ const g = new T.PlaneGeometry(420, 720, 96, 160); g.rotateX(-Math.PI / 2); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i) - 230, l = Math.max(0, Math.abs(x) - 34) / 60; p.setY(i, -.15 + Math.min(l, 1.6) * (15 + 11 * Math.sin(z * .045 + x * .03) + 7 * Math.sin(x * .11 + z * .021) + 2.6 * Math.sin(x * .27 + z * .19) + 1.5 * Math.sin(x * .5 - z * .41)) + (l ? ale(-1, 1) : 0)); p.setZ(i, z); }
  g.computeVertexNormals(); cena.add(new T.Mesh(g, fosco(0x2a1246, { roughness: .62, metalness: .25, envMapIntensity: .7 }))); }

/* vigas: tudo que é treliça, poste e tronco num só desenho instanciado */
const vigas = [], viga = (a, b, e = .14) => vigas.push([a, b, e]);
const torre = (x, z, s = 1) => { const q = (px, y, pz) => V(x + px * s, y * s, z + pz * s), n = [[4, 0], [2.7, 7], [1.5, 14], [.9, 19], [.15, 23]];
  for (let k = 0; k < 4; k++) { const [w, y] = n[k], [u, t] = n[k + 1], c = (r, h) => [q(-r, h, -r), q(r, h, -r), q(r, h, r), q(-r, h, r)], A = c(w, y), B = c(u, t);
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; viga(A[i], B[i], .2 * s); viga(A[i], B[j], .1 * s); viga(A[j], B[i], .1 * s); viga(B[i], B[j], .1 * s); } }
  for (const [y, w] of [[14.5, 7], [18.5, 5.4]]) for (const d of [-1, 1]) { viga(q(d * .9, y, 0), q(d * w, y + .7, 0), .15 * s); viga(q(d * .9, y + 1.7, 0), q(d * w, y + .7, 0), .1 * s); }
  const g = brilho(0xff3b2a, 4 * s, .9); g.position.set(x, 23.4 * s, z); cena.add(g); };
const cabos = []; const cabo = (a, b, f = 2.2) => { for (let i = 0; i < 14; i++) { const p = t => V(0, 0, 0).lerpVectors(a, b, t).add(V(0, -4 * f * t * (1 - t), 0)); cabos.push(p(i / 14), p((i + 1) / 14)); } };
const linha = (x, zs, s) => { zs.forEach((z, i) => { torre(x, z, s); if (i) for (const d of [-7, -5.4, 5.4, 7]) { const y = Math.abs(d) === 7 ? 15 : 19; cabo(V(x + d * s, y * s, zs[i - 1]), V(x + d * s, y * s, z), 2.4); } }); };
linha(-24, [30, -12, -54, -96], 1.05); linha(25, [18, -26, -70], 1.05); linha(-26, [-196, -232], 1); linha(24, [-200, -236], 1);

/* a rua */
const cone = new T.ConeGeometry(1, 1, 4); cone.rotateY(Math.PI / 4); const caixa = new T.BoxGeometry(1, 1, 1);
const parede = fosco(0xb7a0dc, { envMapIntensity: .7 }), telha = fosco(0xe04a2a), acesa = new T.MeshBasicMaterial({ color: 0xffc861 }), madeira = fosco(0x3a2152), folha = fosco(0x4b2f78);
const peca = (g, m, x, y, z, sx, sy, sz) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); cena.add(o); return o; };
for (let i = 0; i < 7; i++) for (const d of [-1, 1]) { const x = d * ale(9.5, 11.5), z = -38 - i * 9 + ale(-1, 1);
  peca(caixa, parede, x, 1.7, z, 5, 3.4, 5.4); peca(cone, telha, x, 4.5, z, 4.4, 2.4, 4.6);
  for (const k of [-1.4, 1.4]) peca(caixa, acesa, x - d * 2.52, 1.9, z + k, .08, 1.1, 1.1); peca(caixa, acesa, x, 1.9, z + 2.72, 1.5, 1.1, .08); peca(caixa, madeira, x - d * 2.53, 1.15, z, .1, 2.2, 1); peca(caixa, parede, x + d * 1.2, 5.2, z - 1.3, .7, 2, .7); peca(caixa, telha, x - d * 2.9, 2.75, z, 1.1, .12, 2);
  for (const w of [1.35, 2.5]) peca(caixa, madeira, x - d * 2.6, w, z + 1.4, .06, .08, 1.3); for (let f = -2; f <= 2; f++) viga(V(x - d * 4.1, 0, z + f * 1.6), V(x - d * 4.1, .95, z + f * 1.6), .1); viga(V(x - d * 4.1, .75, z - 3.6), V(x - d * 4.1, .75, z + 3.6), .08);
  const g = brilho(COR.ouro, 7, .35); g.position.set(x - d * 3, 2, z); cena.add(g); }
const copas = [];
const araucaria = (x, z, s, y0 = 0) => { viga(V(x, y0, z), V(x, y0 + 10 * s, z), .38 * s); for (let k = 0; k < 4; k++) { const y = 10.2 - k * 1.15, r = 3.7 - k * .55; copas.push([x, y0 + y * s, z, r * s, s, k * .7 + x]); } };
for (let i = 0; i < 16; i++) araucaria((i % 2 ? 1 : -1) * ale(17, 32), -22 - i * 6.2, ale(.8, 1.5));
for (let i = 0; i < 150; i++) { const d = i % 2 ? 1 : -1, x = d * ale(46, 120), z = ale(-250, 10); const l = (Math.abs(x) - 34) / 60; araucaria(x, z, ale(.7, 1.3), -1.5 + Math.min(l, 1.6) * (15 + 11 * Math.sin(z * .045 + x * .03) + 7 * Math.sin(x * .11 + z * .021) + 2.6 * Math.sin(x * .27 + z * .19) + 1.5 * Math.sin(x * .5 - z * .41))); }
/* copa: galhos em taça, com tufos nas pontas */
{ const pos = [], b = 11; for (let i = 0; i < b; i++) { const a = i / b * 6.283, c = Math.cos(a), e = Math.sin(a), t = .075, y = .62; const A = [c * .08, 0, e * .08], P = [c * .82 - e * t, y * .5, e * .82 + c * t], Q = [c * .82 + e * t, y * .5, e * .82 - c * t]; pos.push(...A, ...P, ...Q, ...A, ...Q, ...P);
    for (let k = 0; k < 5; k++) { const u = k / 5 * 6.283, v = (k + 1) / 5 * 6.283, m = [c * .87, y * .62, e * .87], w = f => [m[0] + Math.cos(f) * .2, m[1] + .02, m[2] + Math.sin(f) * .2]; pos.push(m[0], m[1] + .24, m[2], ...w(v), ...w(u), m[0], m[1] - .12, m[2], ...w(u), ...w(v)); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
  const m = new T.InstancedMesh(g, fosco(0x4a2f7c, { side: T.DoubleSide, roughness: .7 }), copas.length), o = new T.Object3D(); copas.forEach(([x, y, z, q, e, a], i) => { o.position.set(x, y, z); o.rotation.y = a; o.scale.set(q, 2.6 * e, q); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.frustumCulled = false; cena.add(m); }
/* cones de luz: postes e refletores */
const feixeM = (cor, f) => new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { c: { value: new T.Color(cor) }, f: { value: f } }, vertexShader: 'varying float k;varying vec3 n,w;void main(){k=uv.y;vec4 m=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;w=-m.xyz;gl_Position=projectionMatrix*m;}', fragmentShader: 'uniform vec3 c;uniform float f;varying float k;varying vec3 n,w;void main(){float e=abs(dot(normalize(n),normalize(w)));gl_FragColor=vec4(c*f*k*k*e*e,1.);}' });
const coneG = new T.CylinderGeometry(.12, 1, 1, 24, 1, true); coneG.translate(0, -.5, 0);
const feixe = (x, y, z, alt, raio, cor, f) => { const m = new T.Mesh(coneG, feixeM(cor, f)); m.position.set(x, y, z); m.scale.set(raio, alt, raio); cena.add(m); return m; };
for (let i = 0; i < 5; i++) { const z = -30 - i * 15; viga(V(5.6, 0, z), V(5.6, 7.4, z), .22); viga(V(4.2, 6.9, z), V(7, 6.9, z), .16); if (i) for (const d of [4.3, 6.9]) cabo(V(d, 7, z + 15), V(d, 7, z), .7);
  const g = brilho(0xffd08a, 6, .8); g.position.set(4.2, 6.6, z); cena.add(g); feixe(4.2, 6.6, z, 6.6, 3.4, 0xffb466, .5); viga(V(5.95, 5, z), V(5.95, 6.2, z), .6); for (const u of [4.3, 5, 6.2, 6.9]) viga(V(u, 6.95, z), V(u, 7.3, z), .13); }
/* chão molhado, rio e lago refletem a cena */
const espelhoW = innerWidth < 760 ? 512 : 1024;
const espelho = (w, h, frag) => { const m = new T.Reflector(new T.PlaneGeometry(w, h), { textureWidth: espelhoW, textureHeight: espelhoW, clipBias: .002, shader: { uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, t: { value: 0 }, luz: { value: V(0, 5, 0) } }, vertexShader: 'uniform mat4 textureMatrix;varying vec4 u;varying vec3 w;void main(){u=textureMatrix*vec4(position,1.);w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}', fragmentShader: 'uniform sampler2D tDiffuse;uniform float t;uniform vec3 luz;varying vec4 u;varying vec3 w;' + RUIDO + 'vec3 ref(vec2 d){vec2 c=clamp(u.xy/u.w+d,.002,.998);return texture2D(tDiffuse,c).rgb;}' + frag } }); m.material.transparent = true; m.rotation.x = -Math.PI / 2; cena.add(m); return m; };
const AGUA = 'vec3 mar(vec3 v,float dist){vec2 o=w.xz;float a=fb(o*vec2(.5,.9)+vec2(0.,t*.55)),b=fb(o*vec2(1.7,2.6)-vec2(t*.3,-t*.8));vec2 d=vec2(a-.47,(b-.47)*1.9)*.075/(1.+dist*.012);vec3 c=ref(d);float f=.32+.68*pow(1.-max(v.y,0.),3.);return mix(vec3(.07,.035,.17),c*1.12+vec3(.02,.01,.05),f)+vec3(1.,.7,.5)*pow(max(b-.62,0.)*3.,2.)*.35;}';
const chao = espelho(76, 345, AGUA + 'void main(){vec3 v=cameraPosition-w;float D=length(v);v/=D;float x=abs(w.x);vec3 k;float al=1.-smoothstep(28.,37.,x);float rio=smoothstep(-197.,-201.,w.z+sin(w.x*.6)*.8)*smoothstep(12.,10.,w.x+sin(w.z*.4)*.6);float g=fb(w.xz*.34),p=smoothstep(.40,.62,g);float pista=1.-smoothstep(3.6,3.7,x),guia=smoothstep(3.7,3.8,x)*(1.-smoothstep(5.,5.1,x));vec2 d=vec2(ru(w.xz*5.)-.5,ru(w.xz*4.+9.)-.5)*mix(.035,.006,p);vec3 c=(ref(d)+ref(d+vec2(0.,.008))+ref(d-vec2(0.,.008)))/3.;vec3 base=mix(vec3(.115,.05,.17),vec3(.06,.032,.095),pista)+vec3(.09,.06,.12)*guia;base*=.75+.5*fb(w.xz*3.);float f=mix(.16,.66,p)*mix(.55,1.25,pista)*(.3+.7*pow(1.-max(v.y,0.),2.));k=base+c*f;float tr=(1.-smoothstep(.07,.11,x))*step(.5,fract(w.z*.125))+(1.-smoothstep(.04,.08,abs(x-3.35)));k+=vec3(.6,.5,.85)*tr*pista*.75;if(rio>.01){k=mix(k,mar(v,D),rio);float es=smoothstep(-262.,-273.,w.z)*smoothstep(.42,.7,fb(w.xz*.8+vec2(0.,-t*1.6)));k=mix(k,vec3(.85,.78,1.),es*rio*.75);}float L=length(luz-w);k+=vec3(1.,.42,.2)*7./(9.+L*L)*(.35+p*.6);k=mix(k,vec3(.30,.13,.36),1.-exp(-D*D*.0000165));gl_FragColor=vec4(k,al);}'); chao.position.set(0, .06, -106);
const lago = espelho(190, 290, AGUA + 'void main(){vec3 v=cameraPosition-w;float D=length(v);v/=D;vec3 k=mar(v,D);float L=length(luz-w);k+=vec3(1.,.42,.2)*9./(12.+L*L);gl_FragColor=vec4(mix(k,vec3(.42,.17,.38),1.-exp(-D*D*.000012)),1.);}'); lago.position.set(0, 22, -436);
/* trânsito: faróis, lanternas e rastro no asfalto */
const nc = 26, carros = [], lataria = new T.InstancedMesh(caixa, new T.MeshStandardMaterial({ color: 0xffffff, metalness: .8, roughness: .18, envMapIntensity: 1.6 }), nc * 2); lataria.frustumCulled = false; cena.add(lataria); for (let i = 0; i < nc; i++) { lataria.setColorAt(i * 2, new T.Color([0xb9a8e8, 0xff7a58, 0x7a5bd0, 0xffc063, 0x4a3a78][i % 5])); lataria.setColorAt(i * 2 + 1, new T.Color(0x1c1030)); }
for (let i = 0; i < nc; i++) carros.push({ d: i % 2 ? 1 : -1, z: ale(0, 235), v: ale(7, 12) });
const luzesG = new T.BufferGeometry(); luzesG.setAttribute('position', new T.BufferAttribute(new Float32Array(nc * 12), 3)); luzesG.setAttribute('color', new T.BufferAttribute(new Float32Array(nc * 12), 3)); const luzes = new T.Points(luzesG, new T.PointsMaterial({ map: halo, size: 2.3, vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false })); luzes.frustumCulled = false; cena.add(luzes);
{ const c = luzesG.attributes.color; for (let i = 0; i < nc * 4; i++) i % 4 < 2 ? c.setXYZ(i, 1, .92, .75) : c.setXYZ(i, 1, .12, .1); }
/* névoa baixa */
const bruma = pintar(256, 128, (g, w, h) => { for (let i = 0; i < 46; i++) { const x = ale(50, w - 50), y = ale(40, h - 40), q = ale(18, 40), d = g.createRadialGradient(x, y, 0, x, y, q); d.addColorStop(0, 'rgba(255,255,255,.13)'); d.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = d; g.fillRect(0, 0, w, h); } });
const nevoas = Array.from({ length: 22 }, (_, i) => { const s = new T.Sprite(new T.SpriteMaterial({ map: bruma, color: i % 3 ? 0x9a6fd8 : 0xff8a66, transparent: true, opacity: .2, depthWrite: false, blending: T.AdditiveBlending, fog: false })); const e = ale(34, 62); s.scale.set(e, e * .28, 1); s.position.set((i % 2 ? 1 : -1) * ale(24, 60), ale(5, 10), -20 - i * 17); s.userData.x = s.position.x; cena.add(s); return s; });

/* a cidade */
const janelas = () => { const f = (luz) => (g, w, h) => { g.fillStyle = luz ? '#000' : '#fff'; g.fillRect(0, 0, w, h); for (let y = 0; y < 32; y++) for (let x = 0; x < 16; x++) { const n = Math.sin(x * 91.7 + y * 47.3) * 4375.5, a = n - Math.floor(n); if (luz) { if (a > .52 && y % 8 !== 7) { g.globalAlpha = .35 + a * .65; g.fillStyle = a > .9 ? '#d9c8ff' : a > .7 ? '#ffb765' : '#ffd596'; g.fillRect(x * 16 + 3, y * 16 + 4, 10, 9); g.globalAlpha = 1; } } else { g.fillStyle = '#262626'; g.fillRect(x * 16 + 2, y * 16 + 3, 12, 11); } } }; return [f(1), f(0)].map(p => { const c = pintar(256, 512, p); c.wrapS = c.wrapT = T.RepeatWrapping; c.anisotropy = 8; return c; }); };
{ const [luz, rug] = janelas(), P = [], N = [], U = [], arestas = [];
  const bloco = (x, y, z, sx, sy, sz) => { const a = sx / 2, c = sz / 2, dx = Math.floor(ale(0, 16)) / 16, dy = Math.floor(ale(0, 32)) / 32; const face = (p, n, w) => { const u = Math.round(w * .95) / 16, v = Math.round(sy * .8) / 32, uv = n[1] ? [[0, 0], [0, 0], [0, 0], [0, 0]] : [[dx, dy], [dx + u, dy], [dx + u, dy + v], [dx, dy + v]]; for (const i of [0, 1, 2, 0, 2, 3]) { P.push(...p[i]); N.push(...n); U.push(...uv[i]); } }; const t = y + sy, X = x - a, Y = x + a, Z = z - c, W = z + c;
    face([[X, y, W], [Y, y, W], [Y, t, W], [X, t, W]], [0, 0, 1], sx); face([[Y, y, Z], [X, y, Z], [X, t, Z], [Y, t, Z]], [0, 0, -1], sx); face([[Y, y, W], [Y, y, Z], [Y, t, Z], [Y, t, W]], [1, 0, 0], sz); face([[X, y, Z], [X, y, W], [X, t, W], [X, t, Z]], [-1, 0, 0], sz); face([[X, t, W], [Y, t, W], [Y, t, Z], [X, t, Z]], [0, 1, 0], 1);
    for (const [e, f] of [[X, W], [Y, W]]) arestas.push([V(e, y, f), V(e, t, f)]); arestas.push([V(X, t, W), V(Y, t, W)]); };
  for (let i = 0; i < 46; i++) { const d = i % 2 ? 1 : -1, fila = i % 4 < 2 ? 0 : 1, h = ale(13, 34) + fila * 9, w = ale(6.5, 9), q = ale(6.5, 9), x = d * (11.5 + w / 2 - 2.5 + fila * ale(11, 26)), z = -119 - Math.floor(i / 4) * 6.4 - ale(0, 2);
    bloco(x, 0, z, w, h, q); if (ale() > .35) { const k = ale(3, 7); bloco(x, h, z, w * .68, k, q * .68); if (ale() > .5) { viga(V(x, h + k, z), V(x, h + k + 5.5, z), .16); const g = brilho(0xff3b2a, 3.4, .9); g.position.set(x, h + k + 5.5, z); cena.add(g); } } else for (let c = 0; c < 2; c++) peca(caixa, madeira, x + ale(-1.5, 1.5), h + .5, z + ale(-1.5, 1.5), 1.5, 1.1, 1.3); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
  cena.add(new T.Mesh(g, new T.MeshStandardMaterial({ color: 0x4a3180, metalness: .85, roughness: .75, roughnessMap: rug, envMapIntensity: .8, emissive: 0xffffff, emissiveMap: luz, emissiveIntensity: .95 })));
  const L = []; arestas.forEach((a, i) => { if (Math.floor(i / 3) % 4 === 0) L.push(...a); }); cena.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(L), new T.LineBasicMaterial({ color: 0xff7a55, fog: true }))); }
/* luminárias da avenida */
for (let i = 0; i < 6; i++) for (const d of [-1, 1]) { const z = -114 - i * 13; viga(V(d * 4.6, 0, z), V(d * 4.6, 6, z), .15); viga(V(d * 4.6, 6, z), V(d * 3.2, 6.2, z), .11); const g = brilho(0xffc98a, 4.5, .85); g.position.set(d * 3.2, 6, z); cena.add(g); feixe(d * 3.2, 6, z, 6, 2.6, 0xffa95c, .38); }
/* preços da energia, em holograma sobre a avenida */
const nb = 26, barras = new T.InstancedMesh(caixa, new T.MeshBasicMaterial({ color: COR.ouro, transparent: true, opacity: .85, blending: T.AdditiveBlending, depthWrite: false }), nb), ob = new T.Object3D(); barras.frustumCulled = false; cena.add(barras);
const curvaG = new T.BufferGeometry(); curvaG.setAttribute('position', new T.BufferAttribute(new Float32Array(nb * 3), 3)); const curva = new T.Line(curvaG, new T.LineBasicMaterial({ color: 0xff8a66, fog: false })); curva.frustumCulled = false; cena.add(curva);

/* a usina */
const tAgua = tempo;
const concreto = fosco(0xcdbbe8);
{ const f = new T.Shape(); f.moveTo(0, 0); f.lineTo(19, 0); f.lineTo(5, 25); f.lineTo(0, 25); const g = new T.ExtrudeGeometry(f, { depth: 116, bevelEnabled: false }); g.rotateY(-Math.PI / 2); g.translate(58, 0, 0); g.computeBoundingBox();
  const m = new T.Mesh(g, fosco(0x8d74b8, { side: T.DoubleSide })); m.position.set(0, 0, -291); cena.add(m);
  peca(caixa, concreto, 0, 25.4, -288.5, 118, .9, 6.5);
  for (let i = 0; i < 5; i++) { const x = -36 + i * 11; viga(V(x, 25, -286), V(x, -.5, -271.4), 1.9); viga(V(x, 25, -286), V(x, 28.5, -286), 1.6); }
  for (let i = -5; i <= 5; i++) { const s = brilho(COR.ouro, 5, .9); s.position.set(i * 10, 27.6, -285); cena.add(s); }
  for (const d of [-1, 1]) { const m = new T.Mesh(new T.ConeGeometry(36, 50, 9), fosco(0x32184f)); m.position.set(d * 72, 14, -292); cena.add(m); }
  peca(caixa, concreto, 21, 3, -264, 17, 6, 8); peca(caixa, telha, 21, 6.3, -264, 18, .7, 9); for (let i = 0; i < 5; i++) peca(caixa, acesa, 15 + i * 3, 3.4, -259.9, 1.5, 2, .1);
  /* juntas do concreto, guarda-corpo e refletores */
  for (let i = 0; i < 8; i++) { const x = 13 + i * 6; viga(V(x, 25, -285.8), V(x, 0, -271.8), .16); } for (const y of [6, 12, 18]) viga(V(9, y, -271.8 - y * .56), V(57, y, -271.8 - y * .56), .14);
  for (let i = 0; i < 40; i++) viga(V(-58 + i * 3, 25.8, -285.4), V(-58 + i * 3, 27.1, -285.4), .08); viga(V(-58, 27.1, -285.4), V(59, 27.1, -285.4), .1); viga(V(-58, 26.5, -285.4), V(59, 26.5, -285.4), .06);
  for (let i = 0; i < 4; i++) { const f = feixe(-30.5 + i * 11, .5, -262, 32, 6.5, i % 2 ? 0xff8a5c : 0xb58cff, .55); f.rotation.x = Math.PI - .42; peca(caixa, concreto, -36 + i * 11, 29.2, -287, 3.4, 1.6, 4); }
  peca(caixa, concreto, 19, 29.2, -287, 3.4, 1.6, 4); }
const queda = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { t: tAgua }, vertexShader: 'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'uniform float t;varying vec2 q;' + RUIDO + 'void main(){float y=1.-q.y,v=pow(y,.72);float a=fb(vec2(q.x*16.+sin(v*5.)*.25,v*3.2-t*1.15)),b=fb(vec2(q.x*38.,v*7.-t*2.3));float e=smoothstep(.3,.72,a*.62+b*.45);vec3 k=mix(vec3(.24,.16,.55),vec3(.93,.88,1.),e);k=mix(k,vec3(1.,.72,.62),e*.28*(1.-y));k+=vec3(.5,.45,.6)*smoothstep(.72,1.,y)*b;float w=smoothstep(0.,.05,q.x)*smoothstep(1.,.95,q.x);gl_FragColor=vec4(k*(.7+.3*w),1.);}' });
for (let i = 0; i < 4; i++) { const m = new T.Mesh(new T.PlaneGeometry(9, 28.8), queda); m.position.set(-30.5 + i * 11, 12.4, -278.3); m.rotation.x = -.51; cena.add(m); }
const na = 1100, agua = new T.Points(new T.BufferGeometry(), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { t: tAgua, e: { value: 1 } },
  vertexShader: 'uniform float t,e;attribute vec3 s;varying float f;void main(){float k=fract(s.y+t*.22);vec3 p=vec3(-36.+s.x*44.,k*9.*s.z+.3,-271.+k*11.*(s.z-.2));f=sin(k*3.14);vec4 m=modelViewMatrix*vec4(p,1.);gl_PointSize=e*(1100.+1900.*s.z)/-m.z*(.4+k);gl_Position=projectionMatrix*m;}',
  fragmentShader: 'varying float f;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(.8,.72,1.,(1.-d*2.)*.085*f);}' }));
{ const s = []; for (let i = 0; i < na * 3; i++) s.push(ale()); agua.geometry.setAttribute('position', new T.BufferAttribute(new Float32Array(na * 3), 3)); agua.geometry.setAttribute('s', new T.Float32BufferAttribute(s, 3)); agua.frustumCulled = false; cena.add(agua); }
const rotores = []; { const pa = new T.ConeGeometry(.5, 11, 4); pa.translate(0, 5.8, 0); pa.scale(1, 1, .35); const branco = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .5, emissive: 0x6a4f9c, emissiveIntensity: .55 });
  for (const [x, z, y, s] of [[-62, -262, 15, 1], [56, -262, 14, 1.05], [-70, -296, 34, 1.1], [72, -300, 34, 1.1], [-40, -372, 12, 1.5], [36, -378, 12, 1.5]]) { peca(new T.CylinderGeometry(.35, .75, 24, 8), branco, x, y + 12 * s, z, s, s, s);
    const r = new T.Group(); for (let i = 0; i < 3; i++) { const b = new T.Mesh(pa, branco); b.rotation.z = i * 2.0944; r.add(b); } r.position.set(x, y + 24 * s, z + 1); r.scale.setScalar(s); cena.add(r); rotores.push(r); const g = brilho(0xff3b2a, 5, .9); g.position.set(x, y + 24 * s, z + 1.4); cena.add(g); } }

/* os dados: a rede se monta conforme a rolagem */
const rede = new T.Group(); rede.position.set(0, 41, -430); cena.add(rede);
const nn = 170, alvo = [], solto = []; for (let i = 0; i < nn; i++) { const y = 1 - 2 * (i + .5) / nn, r = Math.sqrt(1 - y * y), a = i * 2.39996, k = i % 5 ? 13 : 7; alvo.push(V(Math.cos(a) * r * k, y * k, Math.sin(a) * r * k)); solto.push(V(ale(-60, 60), ale(-24, 34), ale(-20, 50))); }
const pares = []; for (let i = 0; i < nn; i++) for (let j = i + 1; j < nn; j++) if (alvo[i].distanceTo(alvo[j]) < 3.9) pares.push(i, j);
const nosG = new T.BufferGeometry(), nosP = new Float32Array(nn * 3); nosG.setAttribute('position', new T.BufferAttribute(nosP, 3)); const nos = new T.Points(nosG, new T.PointsMaterial({ map: halo, color: 0xffc56b, size: 2.6, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false })); nos.frustumCulled = false; rede.add(nos);
const elosM = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { t: tempo, e: { value: 0 } }, vertexShader: 'attribute vec2 s;varying vec2 k;void main(){k=s;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float t,e;varying vec2 k;void main(){float p=pow(fract(k.x*.5-t*.45+k.y),9.);gl_FragColor=vec4(mix(vec3(.55,.40,.95),vec3(1.,.72,.4),p)*(.42+p*1.6)*e,1.);}' });
const elosG = new T.BufferGeometry(), elosP = new Float32Array(pares.length * 3); elosG.setAttribute('position', new T.BufferAttribute(elosP, 3)); const elos = new T.LineSegments(elosG, elosM); { const v = []; for (let i = 0; i < pares.length / 2; i++) { const a = ale(); v.push(0, a, 1, a); } elosG.setAttribute('s', new T.Float32BufferAttribute(v, 2)); } elos.frustumCulled = false; rede.add(elos);
const plasma = new T.Mesh(new T.SphereGeometry(3, 40, 28), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { t: tempo }, vertexShader: 'varying vec3 n,w,p;void main(){p=normal;vec4 m=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;w=-m.xyz;gl_Position=projectionMatrix*m;}', fragmentShader: 'uniform float t;varying vec3 n,w,p;' + RUIDO + 'void main(){float f=1.-abs(dot(normalize(n),normalize(w)));float a=abs(fb(p.xy*3.+p.z*2.+t*.5)-.48)*9.;float r=pow(max(1.-a,0.),2.);gl_FragColor=vec4(vec3(1.,.42,.2)*pow(f,2.)*1.1+vec3(1.,.6,.35)*r*.75+vec3(.12,.02,.06),1.);}' })); rede.add(plasma);
const aneis = [16.5, 18.6, 21].map((q, i) => { const m = new T.Mesh(new T.TorusGeometry(q, .055, 6, 160), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { t: tempo, e: elosM.uniforms.e }, vertexShader: 'varying float k;void main(){k=uv.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform float t,e;varying float k;void main(){float p=pow(fract(k*3.-t*${(.16 + i * .05).toFixed(2)}),6.);gl_FragColor=vec4((vec3(.42,.3,.8)*.5+vec3(1.,.6,.3)*p*2.)*e,1.);}` })); m.rotation.set(1.15 + i * .28, .3 * i - .3, 0); rede.add(m); return m; });
const nucleo = new T.Mesh(new T.IcosahedronGeometry(4.3, 1), new T.MeshBasicMaterial({ color: 0xff7a4d, wireframe: true, fog: false })); rede.add(nucleo); const aura = brilho(COR.sol, 26, .8); rede.add(aura);
const placas = ['ANEEL', 'MME', 'CCEE', 'ONS'].map((n, i) => { const s = new T.Sprite(new T.SpriteMaterial({ map: pintar(256, 96, (g, w, h) => { g.font = '700 60px "Sofia Sans",Arial,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(n, w / 2, h / 2); }), transparent: true, fog: false, depthWrite: false, depthTest: false })); s.scale.set(7.5, 2.8, 1); s.userData.a = i * 1.5708; rede.add(s); s.userData.n = n; return s; });
if (document.fonts) document.fonts.load('700 60px "Sofia Sans"').then(() => { for (const s of placas) { const c = s.material.map.image, g = c.getContext('2d'); g.clearRect(0, 0, 256, 96); g.font = '700 60px "Sofia Sans",Arial,sans-serif'; g.fillText(s.userData.n, 128, 48); s.material.map.needsUpdate = true; } }).catch(() => {});

/* a corrente: um só condutor, da rua aos dados */
const rota = new T.CatmullRomCurve3([[0, 10, 60], [3, 9, 20], [5.6, 8, -26], [5.6, 8, -60], [5.6, 8, -94], [2, 15, -124], [-2, 19, -160], [2, 17, -196], [14, 17, -230], [21, 9, -262], [18, 31, -282], [6, 33, -304], [0, 36, -350], [0, 41, -426]].map(p => V(...p)));
const fluxo = { t: { value: 0 }, u: { value: 0 } };
const corrente = new T.Mesh(new T.TubeGeometry(rota, 700, .085, 6), new T.ShaderMaterial({ uniforms: fluxo, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: 'varying float k,d;void main(){k=uv.x;vec4 m=modelViewMatrix*vec4(position,1.);d=-m.z;gl_Position=projectionMatrix*m;}',
  fragmentShader: 'uniform float t,u;varying float k,d;void main(){float l=smoothstep(u+.004,u-.004,k);float p=pow(fract(k*34.-t*.9),7.);vec3 c=mix(vec3(.45,.34,.68),vec3(1.,.42,.22),l)+vec3(1.,.8,.5)*p*(.25+l);gl_FragColor=vec4(c,smoothstep(7.,26.,d));}' })); corrente.frustumCulled = false; cena.add(corrente);
const faisca = brilho(0xffa15c, 9), miolo = brilho(0xffffff, 3.2); cena.add(faisca, miolo);
const clarao = brilho(0xff8a5a, 1, .75); clarao.scale.set(46, 1.5, 1); cena.add(clarao); const lampada = new T.PointLight(0xff7a40, 2, 34, 1.6); cena.add(lampada);
const nr = 5, ns = 9, raiosG = new T.BufferGeometry(); raiosG.setAttribute('position', new T.BufferAttribute(new Float32Array(nr * ns * 6), 3)); const raios = new T.LineSegments(raiosG, new T.LineBasicMaterial({ color: 0xffc9a0, transparent: true, opacity: .9, blending: T.AdditiveBlending, depthWrite: false, fog: false })); raios.frustumCulled = false; cena.add(raios);
const fagulhas = (() => { const g = new T.BufferGeometry(), n = 90, a = []; for (let i = 0; i < n * 3; i++) a.push(ale()); g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('s', new T.Float32BufferAttribute(a, 3)); const m = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { t: tempo, e: { value: 1 } }, vertexShader: 'uniform float t,e;attribute vec3 s;varying float f;void main(){float k=fract(s.x+t*(.5+s.y*.6)),a=s.z*6.283,b=s.y*3.14;vec3 p=vec3(cos(a)*sin(b),cos(b)+.4,sin(a)*sin(b))*k*4.5;p.y-=k*k*4.;f=1.-k;vec4 m=modelViewMatrix*vec4(p,1.);gl_PointSize=e*70./-m.z*(1.-k*.6);gl_Position=projectionMatrix*m;}', fragmentShader: 'varying float f;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(vec3(1.,.7,.4)*f*(1.-d*2.)*1.6,1.);}' })); m.frustumCulled = false; cena.add(m); return m; })();
const rastro = Array.from({ length: 12 }, (_, i) => { const s = brilho(COR.sol, 4.2 - i * .28, .55 - i * .042); cena.add(s); return s; });

{ const m = new T.InstancedMesh(caixa, fosco(0x6d4fa6, { metalness: .3 }), vigas.length), o = new T.Object3D(); vigas.forEach(([a, b, e], i) => { o.position.lerpVectors(a, b, .5); o.lookAt(b); o.scale.set(e, e, a.distanceTo(b)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.frustumCulled = false; cena.add(m);
  cena.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(cabos), new T.LineBasicMaterial({ color: 0x8c72c4 }))); }

/* câmera: estações nos índices pares, passagens nos ímpares */
const olho = new T.CatmullRomCurve3([[0, 11, 52], [-3, 9, 10], [-5, 5.5, -22], [0, 10, -80], [5, 13, -108], [0, 15, -176], [-13, 14, -212], [0, 38, -300], [0, 36, -386]].map(p => V(...p)));
const mira = new T.CatmullRomCurve3([[0, 14, -60], [0, 8, -50], [2, 5, -62], [0, 11, -140], [0, 16, -165], [0, 14, -250], [0, 14, -285], [0, 34, -400], [0, 39, -430]].map(p => V(...p)));
const naRota = [.06, .1, .2, .3, .38, .5, .6, .8, 1];
const lado = [0, .5, 1, .4, 1, .3, 1, .4, 1.25];
const entre = (l, t) => { const x = Math.min(Math.max(t, 0), .9999) * (l.length - 1), i = Math.floor(x); return l[i] + (l[i + 1] - l[i]) * (x - i); };

/* a luz da viagem: o sol se põe na rua, é noite na cidade e na usina, e amanhece nos dados */
const hora = { a: [0x0c041a, 0x1a0a36, 0x03061c, 0x050a26, 0x1b1750], b: [0x361459, 0x5a1f5c, 0x0d1747, 0x14285c, 0x6a3a86], c: [0xdb403d, 0xf25a2e, 0x29388f, 0x2c6a94, 0xd8604c], d: [0xff9e40, 0xffb545, 0x4a62c8, 0x62b8c4, 0xe8995a], n: [0x3a1a55, 0x58264f, 0x0f1440, 0x16295a, 0x6d3a6a], p: [0xff7a45, 0xff8b3d, 0x5a6ee0, 0x6fb4d8, 0xffa05c] };
for (const k in hora) hora[k] = hora[k].map(x => new T.Color(x));
const quanto = { sol: [34, 15, -70, -58, 62], aura: [.6, .75, .12, .1, .26], ast: [.7, .35, 1, .9, .15], lua: [0, 0, 1, .55, 0], poente: [1.5, 1.8, .75, 1.1, 1.7], geral: [.5, .55, .42, .6, .7] };
const mistura = (alvo, l, p) => { const x = Math.min(Math.max(p, 0), .9999) * 4, i = Math.floor(x); return alvo.copy(l[i]).lerp(l[i + 1], x - i); };
const luzDaHora = p => { const u = domo.uniforms; for (const k of ['a', 'b', 'c', 'd']) mistura(u[k].value, hora[k], p); mistura(cena.fog.color, hora.n, p); mistura(poente.color, hora.p, p);
  poente.intensity = entre(quanto.poente, p); geral.intensity = entre(quanto.geral, p) + relampago * 1.6; u.fl.value = relampago; estrelas.material.opacity = entre(quanto.ast, p); const e = entre(quanto.lua, p); lua.material.uniforms.e.value = e; auraLua.material.opacity = e * .55;
  const a = entre(quanto.aura, p); auraSol.material.opacity = a; fulgor.material.opacity = a * .8; discoSol.position.y = auraSol.position.y = fulgor.position.y = entre(quanto.sol, p); };
/* um toque na cena solta um raio da corrente até o ponto tocado */
let relampago = 0, golpe = 0; const ng = 4, gs = 16, golpeG = new T.BufferGeometry(); golpeG.setAttribute('position', new T.BufferAttribute(new Float32Array(ng * gs * 6), 3));
const golpeL = new T.LineSegments(golpeG, new T.LineBasicMaterial({ color: 0xfff0dc, transparent: true, blending: T.AdditiveBlending, depthWrite: false, depthTest: false, fog: false })); golpeL.frustumCulled = false; golpeL.visible = false; cena.add(golpeL);
const contas = Array.from({ length: 26 }, () => { const s = brilho(0xff9a5c, 1, 0); s.material.depthTest = false; s.visible = false; cena.add(s); return s; }), impacto = brilho(0xffe2b8, 1, 0); impacto.material.depthTest = false; cena.add(impacto);
const fimG = V(0, 0, 0), dirG = V(0, 0, 0);
const soltar = (cx, cy) => { const r = tela.getBoundingClientRect(); dirG.set((cx - r.left) / W * 2 - 1, 1 - (cy - r.top) / H * 2, .5).unproject(cam).sub(cam.position).normalize(); const D = Math.min(Math.max(faisca.position.distanceTo(cam.position), 9), 45); fimG.copy(cam.position).addScaledVector(dirG, D); golpe = 1; relampago = 1; if (fimG.y < .3 && dirG.y < 0) fimG.copy(cam.position).addScaledVector(dirG, Math.max((cam.position.y - .3) / -dirG.y, 4)); pedir(); };
const desenhaGolpe = () => { const on = golpe > .02; golpeL.visible = on; for (const s of contas) s.visible = on; impacto.visible = on; if (!on) { golpe = 0; relampago = 0; return; }
  const v = golpeG.attributes.position, A = faisca.position, L = A.distanceTo(fimG), esc = fimG.distanceTo(cam.position) / 30; let n = 0;
  for (let g = 0; g < ng; g++) { let x = A.x, y = A.y, z = A.z; for (let i = 1; i <= gs; i++) { const t = i / gs, j = L * .07 * Math.sin(Math.PI * t) * (g ? 1.7 : 1), X = A.x + (fimG.x - A.x) * t + (Math.random() - .5) * j * 2, Y = A.y + (fimG.y - A.y) * t + (Math.random() - .5) * j * 2, Z = A.z + (fimG.z - A.z) * t; v.setXYZ(n++, x, y, z); v.setXYZ(n++, X, Y, Z); if (!g) { for (let q = 0; q < 2; q++) { const s = contas[((i - 1) * 2 + q) % 26], m = q / 2; s.position.set(x + (X - x) * m, y + (Y - y) * m, z + (Z - z) * m); s.scale.setScalar(3.4 * esc); s.material.opacity = golpe * .55; } } x = X; y = Y; z = Z; } }
  v.needsUpdate = true; golpeL.material.opacity = Math.min(golpe * 1.6, 1); impacto.position.copy(fimG); impacto.scale.setScalar((7 + 9 * (1 - golpe)) * esc); impacto.material.opacity = golpe; lampada.intensity += golpe * 9; golpe *= .9; relampago = golpe > .55 || Math.random() < .5 ? golpe * .85 : golpe * .15; };
if (!calmo) viagem.addEventListener('click', e => { if (!e.target.closest('a,button')) soltar(e.clientX, e.clientY); });
/* abertura: a câmera chega enquanto a cidade acende */
let nasceu = 0;

let W = 1, H = 1, comp = null, dpr = 1, teto = 1.75;
const tamanho = () => { W = tela.clientWidth; H = tela.clientHeight; const cel = W < 760; dpr = Math.min(devicePixelRatio || 1, cel ? 1.6 : 1.75, teto); R.setPixelRatio(dpr); R.setSize(W, H, false); cam.aspect = W / H; cam.fov = cel ? 66 : 52; cam.updateProjectionMatrix(); agua.material.uniforms.e.value = H * dpr / 700;
  if (R.capabilities.isWebGL2 && T.UnrealBloomPass && comp !== false) { if (!comp) { comp = new T.EffectComposer(R, new T.WebGLMultisampleRenderTarget(W, H, { format: T.RGBAFormat })); comp.addPass(new T.RenderPass(cena, cam)); comp.addPass(new T.UnrealBloomPass(new T.Vector2(W / 2, H / 2), .34, .5, .8)); } if (!raiosSol) { raiosSol = new T.ShaderPass({ uniforms: { tDiffuse: { value: null }, sol: { value: new T.Vector2(.5, .5) }, f: { value: 1 }, t: { value: 0 } }, vertexShader: PV, fragmentShader: 'uniform sampler2D tDiffuse;uniform vec2 sol;uniform float f,t;varying vec2 q;float r(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5);}void main(){vec2 c=q-.5;float o=dot(c,c);vec3 k=vec3(texture2D(tDiffuse,q-c*o*.012).r,texture2D(tDiffuse,q).g,texture2D(tDiffuse,q+c*o*.012).b);if(f>.01){vec2 d=(q-sol)/26.*.82,p=q-d*r(q+t);float w=1.;vec3 g=vec3(0.);for(int i=0;i<26;i++){vec3 a=texture2D(tDiffuse,clamp(p,0.,1.)).rgb;g+=a*smoothstep(.72,1.1,dot(a,vec3(.5,.4,.1)))*w;w*=.955;p-=d;}k+=g*f*vec3(1.,.66,.42)*.03;}k=mix(k,k*k*(3.-2.*k),.22);k*=1.-o*.62;k+=(r(q*1.7+t)-.5)*.018;gl_FragColor=vec4(k,1.);}' }); comp.addPass(raiosSol); } comp.setPixelRatio(dpr); comp.setSize(W, H); } };
addEventListener('resize', () => { tamanho(); pedir(); });

const secoes = [...viagem.querySelectorAll('section')];
const lerRolagem = () => { const m = innerHeight / 2; let p = 0; for (let i = 0; i < secoes.length - 1; i++) { const a = secoes[i].getBoundingClientRect(), b = secoes[i + 1].getBoundingClientRect(), ca = a.top + a.height / 2, cb = b.top + b.height / 2; if (m >= ca) p = i + Math.min((m - ca) / (cb - ca), 1); } return p / (secoes.length - 1); };
/* para um instante em cada estação antes de seguir */
const pausa = p => { const x = p * 4, i = Math.min(Math.floor(x), 3), f = x - i, g = Math.min(Math.max((f - .14) / .72, 0), 1); return (i + g * g * (3 - 2 * g)) / 4; };
let atual = 0, mx = 0, my = 0, sx = 0, sy = 0, quadro = 0, ultimo = 0, lentos = 0;
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; } }, { passive: true });
const a1 = V(0, 0, 0), a2 = V(0, 0, 0), a3 = V(0, 0, 0); let ultRaio = -1, reflexo = true, raiosSol = null;
/* sem reflexo, o piso e a água continuam, com uma cor fixa no lugar da imagem refletida */
const semReflexo = () => { reflexo = false; const x = new T.DataTexture(new Uint8Array([74, 32, 88, 255]), 1, 1, T.RGBAFormat); x.needsUpdate = true; for (const m of [chao, lago]) { m.onBeforeRender = () => {}; m.material.uniforms.tDiffuse.value = x; } };
const desenhar = t => {
  const alvoP = pausa(lerRolagem()); atual = calmo || window.cenaFixa ? alvoP : atual + (alvoP - atual) * .085; if (Math.abs(alvoP - atual) < 1e-5) atual = alvoP; const p = Math.min(atual, .99999);
  sx += (mx - sx) * .05; sy += (my - sy) * .05;
  olho.getPoint(p, a1); mira.getPoint(p, a2); cam.position.copy(a1); cam.position.x += sx * 5; cam.position.y += -sy * 2.5; if (!calmo && !window.cenaFixa) { nasceu = nasceu || t; const k = Math.max(1 - (t - nasceu) / 3.2, 0), e = k * k * k; cam.position.z += e * 34; cam.position.y += e * 13; } cam.lookAt(a2); if (W < 760) { const k = Math.min(Math.max((p - .8) / .2, 0), 1), f = 66 + 15 * k * k * (3 - 2 * k); if (Math.abs(cam.fov - f) > .05) { cam.fov = f; cam.updateProjectionMatrix(); } }
  const l = entre(lado, p), cel = W < 760; cam.setViewOffset(W, H, cel ? 0 : -W * .17 * l, cel ? H * (.04 + .17 * l) : 0, W, H);
  ceu.position.set(cam.position.x, 0, cam.position.z);
  luzDaHora(p);
  const u = entre(naRota, p); fluxo.u.value = u; fluxo.t.value = t; rota.getPointAt(u, faisca.position); miolo.position.copy(faisca.position); const perto = Math.min(Math.max(faisca.position.distanceTo(cam.position) / 48, .3), 1) * (1 - .75 * Math.min(Math.max((p - .9) / .1, 0), 1)); faisca.scale.setScalar((8 + Math.sin(t * 9) * .8) * perto); miolo.scale.setScalar(3 * perto); clarao.scale.set(46 * perto, 1.4 * perto, 1); clarao.position.copy(faisca.position); lampada.position.copy(faisca.position); lampada.intensity = 1.9 + Math.sin(t * 13) * .35; fagulhas.position.copy(faisca.position);
  if (t - ultRaio > .07) { ultRaio = t; const v = raiosG.attributes.position; let n = 0; for (let i = 0; i < nr; i++) { let x = 0, y = 0, z = 0; const a = Math.random() * 6.283, b = Math.random() * 2 - 1, L = .28 + Math.random() * .3; for (let k = 0; k < ns; k++) { v.setXYZ(n++, x, y, z); x += Math.cos(a) * L + (Math.random() - .5) * .5; y += b * L + (Math.random() - .5) * .5; z += Math.sin(a) * L + (Math.random() - .5) * .5; v.setXYZ(n++, x, y, z); } } v.needsUpdate = true; } raios.position.copy(faisca.position); desenhaGolpe();
  chao.visible = p < .83; lago.visible = p > .8; for (const m of [chao, lago]) { const q = m.material.uniforms; q.t.value = t; q.luz.value.copy(faisca.position); }
  if (p < .62) { const v = luzesG.attributes.position; carros.forEach((c, i) => { const z = c.d > 0 ? 38 - (c.z + t * c.v) % 235 : -197 + (c.z + t * c.v) % 235, x = c.d * 1.75, f = -c.d; ob.scale.set(1.5, .5, 3.7); ob.position.set(x, .62, z); ob.updateMatrix(); lataria.setMatrixAt(i * 2, ob.matrix); ob.scale.set(1.2, .45, 1.9); ob.position.set(x, 1.1, z - f * .2); ob.updateMatrix(); lataria.setMatrixAt(i * 2 + 1, ob.matrix); for (let k = 0; k < 4; k++) v.setXYZ(i * 4 + k, x + (k % 2 ? .5 : -.5), .65, z + f * (k < 2 ? 1.85 : -1.85)); }); lataria.instanceMatrix.needsUpdate = v.needsUpdate = true; } lataria.visible = luzes.visible = p < .62;
  for (const s of nevoas) s.position.x = s.userData.x + Math.sin(t * .07 + s.position.z) * 7;
  rastro.forEach((s, i) => (s.scale.setScalar((4.2 - i * .28) * perto), 1) && rota.getPointAt(Math.max(u - (i + 1) * .0024, 0), s.position));
  if (p > .2 && p < .7) { const v = curvaG.attributes.position; for (let i = 0; i < nb; i++) { const h = 2.6 + 2.1 * Math.sin(i * .55 + t * .7) + 1.4 * Math.sin(i * 1.7 - t * .45) + p * 3, x = -10 + i * .8; ob.position.set(x, 11 + h / 2, -146); ob.scale.set(.46, h, .46); ob.updateMatrix(); barras.setMatrixAt(i, ob.matrix); v.setXYZ(i, x, 12.4 + h, -145.6); } barras.instanceMatrix.needsUpdate = true; v.needsUpdate = true; }
  barras.visible = curva.visible = p > .2 && p < .62;
  tAgua.value = t; rotores.forEach((r, i) => r.rotation.z = -t * (.7 + i * .06));
  rede.visible = p > .6; if (rede.visible) { const k = Math.min(Math.max((p - .78) / .2, 0), 1), e = k * k * (3 - 2 * k);
    for (let i = 0; i < nn; i++) for (let c = 0; c < 3; c++) { const n = 'xyz'[c]; nosP[i * 3 + c] = solto[i][n] + (alvo[i][n] - solto[i][n]) * e; }
    pares.forEach((i, j) => { for (let c = 0; c < 3; c++) elosP[j * 3 + c] = nosP[i * 3 + c]; }); nosG.attributes.position.needsUpdate = elosG.attributes.position.needsUpdate = true;
    elosM.uniforms.e.value = e; plasma.scale.setScalar(.01 + e * (1 + Math.sin(t * 2.4) * .03)); aneis.forEach((a, i) => a.rotation.z = t * (.1 + i * .04)); nos.rotation.y = elos.rotation.y = t * .14; nucleo.rotation.set(t * .3, t * .4, 0); nucleo.scale.setScalar(.01 + e); aura.material.opacity = .3 * e; aura.scale.setScalar(24 + Math.sin(t * 2) * 2);
    for (const s of placas) { const a = s.userData.a + t * .22; s.position.set(Math.cos(a) * 15, Math.sin(a * 2) * 3.5, Math.sin(a) * 15); s.material.opacity = e * (.62 + .38 * Math.sin(a)); } }
  if (raiosSol && comp) { a3.copy(discoSol.position).add(ceu.position).project(cam); raiosSol.uniforms.sol.value.set(a3.x * .5 + .5, a3.y * .5 + .5); raiosSol.uniforms.f.value = W < 760 || p > .32 && p < .8 ? 0 : p > .8 ? .35 : calmo ? .5 : 1; comp.passes[1].strength = (W < 760 ? .27 : .34) * (p > .8 ? 1 - (p - .8) * 2.8 : 1); raiosSol.uniforms.t.value = t % 10; }
  fagulhas.material.uniforms.e.value = H * dpr / 700;
  comp ? comp.render() : R.render(cena, cam); document.documentElement.classList.add("ligada");
};
/* só desenha com a cena à vista; se o aparelho não acompanha, alivia */
let visivel = true;
const passo = ms => { quadro = 0; if (!visivel || document.hidden) return; desenhar(calmo ? 0 : ms / 1000);
  const d = ms - ultimo; ultimo = ms; if (d > 34 && d < 400 && !window.cenaFixa) lentos++; else if (lentos) lentos -= .5; if (lentos > 40) { lentos = -30; if (comp && W < 760) comp = false; else if (dpr > 1.2) { teto = 1.15; tamanho(); } else if (reflexo) semReflexo(); else if (comp) comp = false; }
  if (!calmo) pedir(); };
const pedir = () => { if (!quadro) quadro = requestAnimationFrame(passo); };
new IntersectionObserver(e => { visivel = e[e.length - 1].isIntersecting; if (visivel) pedir(); }).observe(viagem);
addEventListener('scroll', () => { if (visivel) pedir(); }, { passive: true }); document.addEventListener('visibilitychange', pedir);
tamanho(); atual = pausa(lerRolagem()); pedir(); window.cenaPronta = true;
}
}
