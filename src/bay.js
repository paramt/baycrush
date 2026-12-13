import * as T from 'three'
import { randomFrom } from './world.js'

// Looking southeast from the Marin side of the strait. Units are compressed
// metres. The camera and bridge share the same coordinates in both framings.
const { sin, cos, PI, abs, floor, ceil, round, max, min, sqrt } = Math
const sides = [-1,1]
const clamp = x=>max(0,min(1,x))
const mix = (a,b,t)=>a+(b-a)*t
const tau = 2*PI
const geometry = new T.BoxGeometry()

// Use one draw per material. The art palette is authored and shaded directly
// in display RGB, including the reflections in the low-resolution water pass.
function instances(capacity, material) {
  const mesh = new T.InstancedMesh(geometry,material,capacity)
  mesh.frustumCulled = false
  mesh.instanceColor = new T.InstancedBufferAttribute(new Float32Array(3*capacity),3)
  const colors=mesh.instanceColor.array, matrices=mesh.instanceMatrix.array
  mesh.count=0
  function box(x,y,z,w,h,d,c,angle=0,tint=1) {
    const n=mesh.count++, i=n*16, k=n*3
    const co=cos(angle), si=sin(angle)
    matrices[i]=co*w; matrices[i+2]=-si*w; matrices[i+5]=h
    matrices[i+8]=si*d; matrices[i+10]=co*d
    matrices[i+12]=x; matrices[i+13]=y; matrices[i+14]=z; matrices[i+15]=1
    colors[k]=(c>>16)*tint/255
    colors[k+1]=((c>>8)&255)*tint/255
    colors[k+2]=(c&255)*tint/255
  }
  function flush() {
    for (const a of [mesh.instanceMatrix,mesh.instanceColor]) {
      a.clearUpdateRanges()
      a.addUpdateRange(0,mesh.count*a.itemSize)
      a.needsUpdate=true
    }
  }
  return {mesh,box,flush}
}

const atmosphere = `
  uniform vec3 sun;
  float glow(vec3 d) {
    vec3 v = d-sun;
    return exp(-3.3*length(v));
  }
  vec3 daylight(vec3 d) {
    float f=glow(d);
    float h=clamp(d.y*2.62,0.,1.);
    vec3 sky = mix(vec3(.97,.785,.615),vec3(.391,.529,.642),pow(h,.77));
    sky+=vec3(.245,.165,.07)*f;
    sky+=vec3(.14,.128,.069)*pow(f,4.);
    return sky;
  }
`
function firmament(uniforms) {
  const material=new T.ShaderMaterial({
    uniforms,
    depthWrite:false,
    vertexShader:`
      varying vec3 ray;
      void main(){
        ray=vec3(position.x/projectionMatrix[0][0],position.y/projectionMatrix[1][1],-1.)*mat3(viewMatrix);
        gl_Position=vec4(position.xy,1.,1.);
      }
    `,
    fragmentShader:atmosphere+`
      varying vec3 ray;
      void main(){
        vec3 d=normalize(ray);
        vec3 color=daylight(d);
        vec2 cell=floor((d.xy-sun.xy)*410.+.5)/410.;
        color=mix(color,vec3(1.,.999,.822),step(length(cell),.0215));
        color+=vec3(.19,.21,.16)*exp(-length(d-sun)*36.);
        gl_FragColor=vec4(color,1.);
      }
    `,
  })
  const sky=new T.Mesh(new T.PlaneGeometry(2,2),material)
  sky.frustumCulled=false
  sky.renderOrder=99
  return sky
}
const vertex = `
  varying vec3 vWorld, vNormal, vColor;
  void main(){
    vWorld=(instanceMatrix*vec4(position,1.)).xyz+modelMatrix[3].xyz;
    vNormal=normalize(mat3(instanceMatrix)*normal);
    vColor=instanceColor;
    gl_Position=projectionMatrix*viewMatrix*vec4(vWorld,1.);
  }
`
const shade = `
  uniform sampler2D depth;
  uniform mat4 sunlight;
  float castShadow(vec3 p){
    vec3 q=(sunlight*vec4(p,1.)).xyz*.5+.5;
    if(q.x<0. || q.x>1. || q.y<0. || q.y>1.)return 1.;
    float z=q.z-.00062;
    vec2 t=vec2(.00027,0.);
    return .25*(step(z,texture2D(depth,q.xy+t.xy).x)+step(z,texture2D(depth,q.xy-t.xy).x)
              +step(z,texture2D(depth,q.xy+t.yx).x)+step(z,texture2D(depth,q.xy-t.yx).x));
  }
`
const solidShader=atmosphere+shade+`
  varying vec3 vWorld, vNormal, vColor;
  void main(){
    vec3 d=vWorld-cameraPosition;
    float r=length(d);
    vec3 dir=d/r;
    vec3 light=normalize(vec3(-.83,.5,.34));
    float n=dot(vNormal,light);
    float diffuse=max(0.,n)*castShadow(vWorld+.25*vNormal);
    float facing=.78+.21*vNormal.y;
    vec3 color=vColor*(facing*vec3(.86,.96,1.07)+vec3(.632,.482,.312)*diffuse);
    color+=vec3(.018,.028,.043)*(1.-diffuse);
    float f=glow(dir);
    float mist=1.-exp(-pow(max(0.,r-110.)*.000548,1.54));
    mist+=.115*exp(-max(0.,vWorld.y)/38.)*smoothstep(350.,1500.,r);
    vec3 haze=mix(vec3(.63,.705,.737),vec3(.991,.782,.599),f);
    color=mix(color,haze,min(.944,mist));
    color+=vec3(.21,.14,.07)*pow(f,6.);
    gl_FragColor=vec4(color,1.);
  }
`
const cloudShader=atmosphere+`
  varying vec3 vWorld, vNormal, vColor;
  void main(){
    vec3 d=normalize(vWorld-cameraPosition);
    float f=glow(d);
    vec3 sky=daylight(d);
    vec3 cloud=vColor+vec3(.18,.103,.062)*f+vec3(.095,.09,.08)*vNormal.y;
    cloud+=vec3(.29,.204,.09)*pow(f,5.);
    gl_FragColor=vec4(mix(sky,cloud,.69),1.);
  }
`
function sea(uniforms) {
  const material=new T.ShaderMaterial({
    uniforms,
    vertexShader:`
      uniform float time;
      varying vec3 point;
      varying vec3 wind;
      varying float wall;
      void main(){
        vec3 p=instanceMatrix[3].xyz;
        float a=sin(.11*p.x+.38*p.z+1.23*time);
        float b=sin(.26*p.x-.105*p.z-1.65*time);
        float c=sin(instanceColor.b*72.+time*1.5);
        point=(instanceMatrix*vec4(position,1.)).xyz;
        point.y+=.076*floor(1.8*a+1.5*b+2.2*c);
        wind=vec3(a,b,c)+instanceColor*1.4-.7;
        wall=1.-normal.y;
        gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
      }
    `,
    fragmentShader:atmosphere+shade+`
      uniform sampler2D reflection;
      uniform mat4 mirror;
      varying vec3 point,wind;
      varying float wall;
      void main(){
        vec3 d=normalize(point-cameraPosition);
        vec4 q=mirror*vec4(point,1.);
        vec2 uv=q.xy/q.w*.5+.5;
        uv+=vec2(.006*wind.x,.009*wind.y+.017*wind.z);
        vec2 blur=vec2(.003,.018);
        vec3 refl=.36*texture2D(reflection,uv).rgb+.23*(texture2D(reflection,uv+blur).rgb+texture2D(reflection,uv-blur).rgb)
                    +.09*(texture2D(reflection,uv+2.*blur).rgb+texture2D(reflection,uv-2.*blur).rgb);
        float horizon=pow(1.-abs(d.y),3.);
        vec3 base=mix(vec3(.108,.254,.29),vec3(.41,.554,.585),horizon);
        vec3 water=mix(base,refl,.208+.44*horizon);
        water+=vec3(.020,.026,.029)*(wind.x+.65*wind.z);
        float light=castShadow(point);
        float streak=exp(-abs(d.x-sun.x+.028*wind.x)*14.);
        water=mix(water,vec3(.977,.714,.426),streak*(.32+.13*wind.y));
        water+=vec3(.74,.57,.34)*smoothstep(.74,1.55,wind.z+.44*wind.y)*streak;
        water+=vec3(.18,.18,.158)*smoothstep(1.68,2.24,wind.x+.64*wind.y);
        gl_FragColor=vec4(water*(.816+.184*light)*(1.-.155*wall),1.);
      }
    `,
  })
  const {box,mesh}=instances(19500,material)
  const rng=randomFrom(671)
  // Larger blocks at the horizon keep the glints roughly pixel-sized.
  for(let z=83;z<2240;){
    const d=(z+133)**2*.000041, w=(z+50)*.009
    for(let x=-77;x<77;x++)box((x+.5)*w,-1.03,-z-d*.5,w,2,d,floor(rng()*16777215))
    for(const sign of sides) {
      let x=77*w
      for(let j=0;j<13;j++) {
        const width=w*(1+j*.61)
        box(sign*(x+width*.5),-1.03,-z-d*.5,width,2,d,floor(rng()*16777215))
        x+=width
      }
    }
    z+=d
  }
  return mesh
}

// The bridge is built on an oblique local lattice. +s points toward Marin.
const theta=.323, ct=cos(theta), st=sin(theta)
function bridgeOrigin(box) {
  return (x,y,s,w,h,d,c,tint=1)=>box(
    108+x*ct+s*st, y, -365-x*st+s*ct, w,h,d,c,theta,tint)
}
const vermilion=0xc45135, rust=0x963b2c, orange=0xef7642, garnet=0x6d2a24
const deck=46, peak=178, span=553
function suspension(box,rng) {
  const b=bridgeOrigin(box)
  // Side anchorage, main span and side span. A close-spaced voxel stair
  // follows the catenary while the suspenders stay absolutely vertical.
  function cable(s) {
    const t=s>0 ? s/267 : s < -span ? (-span-s)/230 : -s/span
    return s>0 || s < -span ? peak-124*(2*t-t*t) : peak-466*t*(1-t)
  }
  for(const side of sides){
    const x=side*18.8
    for(let s=-782;s<263;s++){
      const a=cable(s), c=cable(s+1)
      b(x,(a+c)/2,s+.5,2.12,abs(a-c)+2.09,1.01,vermilion,.92+rng()*.095)
    }
    for(let s=-775;s<260;s+=9.75){
      const h=cable(s)
      b(x,(h+deck)/2,s,.49,h-deck,.55,rust)
      b(x,h,s,2.5,2.5,.97,rust)
      b(x,deck+.53,s,1.17,2.7,1.1,vermilion)
    }
  }
  b(0,deck-1.5,-260,35,2.9,1050,0x685653)
  b(0,deck-.22,-260,31.7,.45,1050,0x49484a)
  b(0,deck+.43,-260,.54,.91,1050,0xd1b685)
  for(const side of sides) {
    b(side*16.9,deck+.26,-260,2.92,.56,1050,0xb9a082)
    b(side*15.32,deck+.5,-260,.28,1,1050,rust)
    b(side*14.87,deck+.014,-260,.22,.05,1050,0xe2cfac)
    for(let j=1;j<=2;j++)for(let s=-782;s<263;s+=11)
      b(side*(.23+j*4.83),deck+.012,s,.19,.047,5.4,0xe2d8bf)
    for(const y of [deck-7.4,deck-1,deck+1.7]){
      b(side*18.18,y,-260,.86,y>deck?.32:1.19,1050,vermilion)
    }
    for(let s=-778;s<262;s+=6){
      b(side*18.07,deck-2.98,s,.82,9.5,.61,rust)
      for(let k=0;k<5;k++)b(side*18,deck-6.68+k*1.14,s+.52+k*1.2,.64,1.92,1.33,rust)
    }
    for(let s=-753;s<259;s+=31) {
      b(side*15.52,deck+3.91,s,.31,7.91,.31,vermilion)
      b(side*14.35,deck+7.88,s,2.59,.32,.35,rust)
      b(side*13.47,deck+7.67,s,1.22,.27,.62,0xffdf99)
    }
  }
  for(let i=0;i<2;i++){
    const z=-span*i
    // Stepped oval cutwater with a salt-stained tide line.
    for(let j=0;j<5;j++){
      b(0,3.65,z,76-7*j,8,20+j*7,0xa79a84)
      b(0,.9,z,76.7-7*j,3,20.6+j*7,0x605853)
      b(0,7.98,z,73-7*j,.84,18+j*7,0xcabba0)
      for(const a of sides) {
        for(let k=0;k<4;k++){
          const wet=.88+.11*((k*7+j*5)%9)/8
          b((36.15-3.5*j)*a,3.84+k*.91,z+10.14+j*3.5,2.88,.9,.34,0xa79a84,wet)
        }
      }
    }
    b(0,12,z,63,8,26,0xc1aa88)
    b(0,14.5,z,59,7,21,0x96816c)
    b(0,17,z,62,2.5,23,0xd9bc95)
    b(0,10.48,z,63.34,.33,26.64,0x8f7e6b)
    b(0,14.85,z,59.32,.36,21.39,0x776855)
    for (let j=-7;j<=7;j++) {
      b(4.14*j,12,z+13.03,4.08,2.69,.11,0xc1aa88,.93+.075*sin(j*4))
      b(4.14*j,9.26,z+13.02,4.08,1.62,.11,0xc1aa88,.92+.052*cos(j*2))
    }
    for(const x of [-14.76,-9.9]){
      b(x,10.23,z+13.6,.35,11.54,.43,0x685442)
      b(x,15.97,z+12.33,.35,.34,2.92,0x685442)
    }
    for(let k=0;k<10;k++)b(-12.33,5.18+k*1.15,z+13.81,4.99,.27,.32,0x92664a)
    for(let k=0;k<38;k++) {
      const x=18*sin(k*1.73)
      b(x,.46,z+25.2+2*sin(k*2.67),1+2*cos(k*.24)**2,.31,1.21,0xadc4b7)
    }
    for(const side of sides) {
      const x=side*21.6
      // The towers' vertical, fluted Art Deco ribs and construction joints.
      b(x,35,z,12.8,35,18,rust)
      for (const k of sides) {
        b(x+k*5.4,34.5,z+8.68,2.2,33,1.2,vermilion,.87)
        b(x+k*5.4,20.5,z+9.23,2.4,4.5,.35,garnet)
        b(x+k*1.58,35,z+9.18,1.46,34,.38,vermilion,.81)
        b(x-6.4,34,z+k*6.8,.78,33,4,vermilion)
      }
      for(let k=0;k<6;k++) {
        b(x,18.6+5.4*k,z,13.53,.31,19.12,rust)
        b(x-6.47,20.6+5.4*k,z+3.3*cos(k*4.51),.24,2.31,3,rust,.92)
      }
      for(let k=0;k<4;k++){
        const w=11.8-.73*k
        const y=17+40*k
        b(x,y+20,z,w,40,15-.48*k,vermilion)
        for(const a of sides) {
          b(x+a*(w/2-.84),y+20,z,1.62,40,16.2-.46*k,vermilion)
          b(x+a*(w/2-.38),y+20,z+8.11-.23*k,.72,40,.23,orange,.86)
          b(x+a*1.42,y+20,z+7.57-.24*k,.73,40,.42,rust)
          b(x+a*w*.5,y+20,z-3.7,.61,40,1.74,rust)
        }
        for(let j=0;j<16;j++){
          const t=y+1.25+2.5*j
          const offset=(rng()-.5)*(w-4)
          b(x+offset,t,z+7.54-.24*k,1.18+2.2*rng(),2.5,.12,vermilion,.88+rng()*.22)
          b(x-w*.5,t,z+(rng()-.5)*8,.28,2.5,1.61+2*rng(),vermilion,.84+rng()*.29)
        }
        b(x,y+.18,z,w+.22,.47,15.49-.48*k,rust)
      }
      b(x,175,z,11.1,6,14.9,vermilion)
      b(x,178.6,z,9.6,2,13,rust)
      b(x,180,z,7.9,1.4,10,vermilion)
      b(x,181.5,z,1.1,2.5,1.1,garnet)
      b(x,183,z,1.15,.95,1.15,0xff8a62)
      b(x+side*1.5,183,z-4,.25,7,.25,0x6b4532)
    }
    for(const y of [37,74,99,124,149,171]){
      b(0,y,z,38,5.9,8.97,rust)
      b(0,y+.2,z+4.49,38,4.6,.59,vermilion)
      b(0,y+2.74,z,38,.89,10.83,orange,.83)
      b(0,y-2.82,z,38,1.23,10.33,rust)
      for(const s of sides)for(let i=0;i<4;i++){
        b((11.52+i*1.52)*s,y-3.42-i*1.27,z,2,1.41,8.83,rust)
        b((12.91+i*1.45)*s,y+3.45+i*1.05,z,1.83,1.2,8.89,vermilion)
      }
      for(let j=-5;j<=5;j++) b(j*2.81,y,z+4.96,.24,4.7,.32,rust)
    }
  }
}

function cloudBanks(box,rng) {
  // Clouds are clusters of lit vapour blocks with long, low shadow bases.
  for (const [x,y,z,w,h,n] of [
    [-1200,982,-3300,1460,225,53],[-308,1012,-3800,955,155,31],
    [1410,882,-3300,1350,251,57],[2300,542,-3590,1440,155,45],
    [-458,514,-3030,1140,103,35],[-1320,339,-3570,2270,98,51],
    [366,265,-3000,1300,64,45],[1082,364,-3500,500,52,18],
  ]) {
    for(let i=0;i<n;i++) {
      const a=rng()-.5, b=rng(), f=cos(a*PI)
      const cx=x+a*w, cy=y+floor((b*f*.98-.37)*h/14)*14
      const width=w*(.06+.26*rng())
      box(cx,cy,z+80*rng(),width,12+h*(.07+.16*rng()),77+rng()*201,
        b<.35 ? 0xbb9d8c : b<.72 ? 0xe1b699 : 0xf3d3aa)
      if(i%4===0)box(cx+width*.13,cy-28,z+198,width*.23,9,32,0xf1d4ad)
    }
  }
}

function peninsula(box,rng) {
  // Distant ridges, low-lying city blocks and the bayfront.
  for(let j=0;j<4;j++){
    const z=-2410+j*253
    for(let i=-85;i<=85;i++) {
      const x=35*i, n=sin(i*.17+j*2)+.48*cos(i*.31-j)+.25*sin(i*.61+j*2)
      const h=max(24,round((192-39*j + n*(41-5*j) + 13*rng())/9)*9)
      box(x,h/2,z+38*rng(),35.04,h,152, [0x6d7279,0x465569,0x39495b,0x334652][j])
    }
  }
  // Curving hills to both sides of downtown.
  for(let i=-72;i<=79;i++) {
    const x=i*20, z=-1250-96*cos(i*.065)+80*sin(i*.17)
    const hill=15+max(0,130*Math.exp(-((x+199)**2)/95000)+78*Math.exp(-((x-580)**2)/49200))
    box(x,hill*.47,z-90,20.1,hill,210,0x576052)
    for(let k=0;k<3;k++) {
      const y=round((hill*(.86-.35*k))/4)*4
      const z1=z+38*k
      box(x,y/2,z1,20.1,y,49,0x526354)
      for(let j=0;j<2;j++){
        const c=[0xc2a68c,0xcdbc9e,0xb0a591,0x8a867d,0xa08470][floor(rng()*5)]
        box(x+10*j-5,y+3,z1+14,9,7+9*rng(),18,c)
      }
    }
  }
  for(let i=0;i<216;i++) {
    const x=rng()*771-147, z=-1440+rng()*280
    const h=39+max(0,1-abs(x-215)/395)*(rng()*117+8)
    const w=13+rng()*21
    const tone=[0xa6abb0,0x798894,0x5f777e,0xc8baaa,0xd8cbbd,0x5a697c][floor(rng()*6)]
    box(x,h/2,z,w,h,w,tone)
    box(x-1,h+2,z,w*.74,5,w*.72,0x819098)
    for(let j=26;j<h;j+=11)box(x,j,z+w*.5,w*.92,3,.65,0x4a5b66)
  }
  // Transamerica Pyramid, Salesforce Tower and Telegraph Hill.
  for(let i=0;i<28;i++){
    const w=46-i*1.54
    box(64,39+i*6.32,-1129,w,6.44,w,0xd7cbb0)
    if(i<21)box(64,39+i*6.32,-1129,w+.12,1.83,w+.12,0x9a9d9b)
  }
  for(const s of sides)box(64+s*13,92,-1129,8,85,15,0xcebcaa)
  for(let i=0;i<28;i++){
    const w=52-(i/28)**3*20
    box(184,28+7.3*i,-1160,w,7.4,w*.74,0x55788d)
    box(184,28+7.3*i,-1160,w*.74,7.4,w,0x65808f)
    box(184,31+7.3*i,-1160,w*.78,1.52,w+.8,0xc3c6c3)
  }
  for(let i=-12;i<=11;i++){
    const x=-163+i*9
    const h=115-abs(i)*6+sin(3*i)*4
    box(x,h*.5,-1111,9.13,h,64,0x626b53)
    box(x,h,-1091,8.8,12,16,0x454d3e)
    box(x,h*.32,-1062,9.15,h*.64,37,0x848169)
    box(x,h*.64+5,-1053,7.95,10,14,0xbea68f)
  }
  box(-163,140,-1102,13,62,14,0xe8d3b5)
  box(-163,166,-1102,17,8,19,0xb39f87)
  box(-163,172,-1102,18,4,19,0xf3dcb9)
  for(const x of [-521,-425,-319,361,435,584]) {
    box(x,4,-1030,43,8,119,0x8f7762)
    box(x,12,-1033,32,9,92,0xb09174)
  }
  // Old brick Fort Point and the anchorage beneath the far approach.
  for(let i=-57;i<=14;i++) {
    const z=-1098+min(97,abs(i)*10)
    const h=max(2,(1+cos((i+18)*.088))*38+sin(i*.57)*7+rng()*4)
    for(let j=0;j<5;j++){
      const H=max(3,h*(1-.22*j)+rng()*6)
      box(-145+i*8,H/2,z+j*23,8.1,H,24,0x73724b)
      if(rng()>.5)box(-145+i*8,H+2,z+j*23,7.8,5+rng()*7,12,0x414d3a)
      else box(-145+i*8,H+4,z+j*23,6,7+rng()*3,11,0xcaaf93)
    }
  }
  box(-126,13,-1012,105,26,66,0x9b5d44)
  box(-126,26,-1012,110,3,72,0x66473d)
  for(let i=-6;i<=6;i++)for(const y of [7,15,23])
    box(-126+i*7,y,-978,3,4,2,0x332d2b)
}

function headland(box,rng) {
  const rock=[0x5c5c53,0x696250,0x746a55,0x484f4a,0x686257]
  const green=[0x777344,0xa49050,0x727242,0x4f5a3a,0x8e7e45]
  for(let i=-42;i<=0;i++)for(let j=-64;j<=-20;j++){
    const x=i*3,z=j*3
    const h=min(65,floor(57-abs(x+76)*.52+.56*(z+134)+2*cos(i*.54)+2*sin(j*.52)+rng()*4))
    if (h<.2)continue
    box(x,h*.5,z,3.02,h,3.02,rock[floor(rng()*5)])
    if (h>=8)box(x,h,z,3.1,1.35,3.08,green[floor(rng()*5)])
    if(h>=9 && rng()<.16) {
      box(x,h+1.4,z,2.6+rng()*2.4,1.5+rng()*1.75,3,0x454f34)
      box(x+.3,h+2.68,z+.32,2.2,1.35,2.1,0x647042)
    } else if(h>=18 && rng()<.22) {
      for(let k=0;k<3;k++){
        const u=x-1+rng()*2.3,v=z-1+rng()*2
        box(u,h+1.03,v,.23,1.58,.23,0x6f6934)
        box(u,h+1.91,v,.49,.52,.43,k%2 ? 0xeabc57:0xc57633)
      }
    }
  }
  function cypress(x,y,z,scale) {
    const b=(u,v,w,width,h,d,c)=>box(x+u*scale,y+v*scale,z+w*scale,width*scale,h*scale,d*scale,c)
    const pine=[0x1a3029,0x293b2d,0x394a2f,0x405335]
    for(let j=0;j<8;j++)b(-floor(j/3)*.66,j*2.25,0,1.74,2.3,1.65,0x3d3529)
    for(let branch=0;branch<7;branch++){
      const s=branch%2===0 ? -1:1
      const n=5+floor(rng()*7)
      const a=6+rng()*8
      for(let j=0;j<n;j++)b(-1+j*s,a+j*.72,0,1.58,1.34,1.4,0x43372a)
      for(let j=0;j<45;j++){
        const t=-1+s*n+rng()*9-4.5
        const u=rng()*8-4
        const h=floor(1+3*rng())
        b(t,a+n*.72+h,u,1+3*rng(),1+h*.43,1+rng()*2.87,pine[h-1])
      }
    }
  }
  cypress(-82,52,-134,1.06)
  cypress(-58,45,-134,.61)
  cypress(-44,35,-143,.38)
}

function traffic(box,t) {
  const b=bridgeOrigin(box)
  const paint=[0xead9be,0x738186,0x635d53,0x404852,0xd5924c,0xa04a37,0x456272,0xeee7d7]
  for(const s of sides)for(let i=0;i<3;i++)for(let k=0;k<29;k++){
    const x=s*(2.69+i*4.82), a=(k*17+i*19+44+s)
    const z=-775+((k*35+sin(a)*7+13*i+1020+s*t*(15-i*1.8))%1020+1020)%1020
    const truck=a%11===0, bus=a%13===0
    const l=truck?10.4:bus?8.7:5.31
    const c=bus?0xe0aa55:paint[a%8]
    b(x,deck+.79,z,2.22,1.44,l,c)
    b(x,deck+1.87,z-.15*s,2,1.1,l-.7,0x31424a)
    b(x,deck+2.4,z-.17*s,2,.22,l-1,c)
    if(truck)b(x,deck+2.44,z-1.13*s,2.38,2.97,l-2.22,0xe2ddce)
    for(const side of sides) {
      b(x+.73*side,deck+.92,z+l*.5,.44,.29,.23,s>0?0xffedbf:0xf17248)
      if(z>-413) {
        b(x+side*1.1,deck+.54,z-l*.31,.38,.97,.97,0x323032)
        b(x+side*1.1,deck+.54,z+l*.31,.38,.97,.97,0x323032)
      }
    }
  }
}

function vessel(box,time,speed,baseX,z,scale,type,dir) {
  const x=baseX+dir*speed*time
  function b(u,y,v,w,h,d,c) {
    box(x+u*scale*dir,y*scale,z+v*scale,w*scale,h*scale,d*scale,c)
  }
  const hull=type===2?0x9f4d37:0x253b43, white=0xf2ead8
  b(0,.6,0,24,2.1,7.3,hull)
  b(0,1.98,0,25.2,.86,7.87,type===1?white:hull)
  for(let k=0;k<4;k++)b(12+k,1.31,0,1.36,2.11,7-k*1.8,hull)
  b(0,2.42,0,25.45,.28,7.62,white)
  if(type===0) {
    // Two-deck commuter ferry with a varnished pilot house and tiny mast.
    b(-1.8,3.66,0,19.66,2.43,6.83,white)
    b(-1.8,4.11,0,19.71,1.21,6.93,0x28404a)
    for(let k=0;k<11;k++)b(-10+k*1.71,4.11,0,.25,1.31,7.09,white)
    b(-1.7,5.1,0,20.63,.65,7.51,white)
    b(2.92,6.67,0,8.22,2.61,6.14,white)
    b(3.42,7.1,0,7.42,1.43,6.37,0x394f57)
    b(2.88,8.07,0,9.21,.5,6.93,white)
    b(-4.5,7.33,0,2.34,4.2,3.5,0xba5232)
    b(-4.5,9.5,0,2.41,.69,3.65,0x292e2f)
    b(2,10.43,0,.34,4.58,.35,0x553e2c)
    b(1,12.62,0,2.41,1.16,.42,0xe5713d)
    b(-8.6,6.17,0,3.77,1.5,5.78,0xb27438)
  } else if(type===1){
    b(-.6,3.62,0,9.23,2.92,5.53,white)
    b(1,14.63,0,.33,27.3,.32,0x453e33)
    for(let k=0;k<17;k++){
      const w=(17-k)*.65
      b(.44-w*.5,5.8+1.23*k,0,w,1.25,.36,white)
      if(k<12)b(1.55+(12-k)*.36,4.2+1.52*k,0,(12-k)*.69,1.54,.33,0xf0d5ae)
    }
  } else {
    b(-9.44,5,0,4.62,6.2,6.64,white)
    b(-9.44,7.44,0,5,.88,7.2,0x334955)
    for(let k=0;k<5;k++)for(let j=0;j<3;j++)
      b(-5+k*3.65,4.32,2.25*(j-1),3.44,2.15+(k+j)%3,2.09,[0xb36541,0x365767,0xd49c53][(k+j)%3])
  }
  // Spreading, broken whitewater trails.
  for(let i=0;i<64;i++){
    const f=i/64
    const a=i*27.72-time*.72
    const u=12-62*f
    for(const s of sides) {
      const v=s*(2.52+9*f+sin(a)*.92)
      b(u,.18+.22*cos(a),v,1.45+2.75*(1-f),.33,1.2+1.1*sin(a*1.31),f<.4?0xf3f1d9:0x9db8ad)
    }
  }
}

function gulls(box,t) {
  for(let i=0;i<8;i++){
    const s=1.22+.48*sin(i*17.7)
    const x=-35+i*12+41*sin(t*.108+i*2.9)
    const z=-221-i*11
    const y=147+13*sin(i*3.8)+3*sin(t*.7+i)
    const wing=.39+.31*sin(t*3.5+i*3)
    box(x,y,z,s,.51*s,.77*s,0x505559)
    for(const d of sides)for(let k=0;k<6;k++) {
      const bank=d*k*.11*sin(i*4+t*.46)
      const dy=(k<4?k*wing:3*wing-(k-3)*.27)+bank
      box(x+d*s*(k*.53+.37),y+s*dy,z,.62*s,(k<4 ? .75 : .51)*s,.62*s,
        k>=3?0x303c41:0x68645e)
    }
  }
}

export class Bay {
  constructor(canvas) {
    this.canvas=canvas
    const renderer=this.renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
    this.scene=new T.Scene()
    this.camera=new T.PerspectiveCamera(43,1,1.2,5800)
    this.reflected=new T.PerspectiveCamera(43,1,1.2,5800)
    this.image=new T.WebGLRenderTarget(832,512,{minFilter:T.LinearFilter,magFilter:T.LinearFilter})
    const shadow=new T.WebGLRenderTarget(2048,2048)
    shadow.depthTexture=new T.DepthTexture(2048,2048)
    this.shadow=shadow
    const source=new T.OrthographicCamera(-355,355,355,-355,1,2100)
    const target=new T.Vector3(55,60,-366)
    source.position.set(-830,500,340).add(target)
    source.lookAt(target)
    source.updateMatrixWorld()
    const uniforms = this.uniforms = {
      time:{value:0},sun:{value:new T.Vector3(.115,.117,-1).normalize()},
      sunlight:{value:source.projectionMatrix.clone().multiply(source.matrixWorldInverse)},
      depth:{value:shadow.depthTexture},mirror:{value:new T.Matrix4()},reflection:{value:this.image.texture},
    }
    const material=new T.ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader:solidShader})
    const rng=randomFrom(10111)
    const world=instances(24000,material)
    suspension(world.box,rng)
    peninsula(world.box,rng)
    headland(world.box,rng)
    this.world=world.mesh
    this.scene.add(world.mesh)
    // Sunlight on the static terrain only needs to be captured once.
    this.scene.overrideMaterial=new T.MeshDepthMaterial()
    renderer.setRenderTarget(shadow)
    renderer.render(this.scene,source)
    this.scene.overrideMaterial.dispose()
    this.scene.overrideMaterial=null
    renderer.setRenderTarget(null)

    const sky=firmament(uniforms)
    this.ocean=sea(uniforms)
    const clouds=instances(900,new T.ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader:cloudShader}))
    cloudBanks(clouds.box,rng)
    this.clouds=clouds.mesh
    this.moving=instances(3200,material)
    this.scene.add(sky,this.ocean,this.clouds,this.moving.mesh)
  }

  draw(timeSeconds,motion=true) {
    const t=motion ? timeSeconds : 0
    const {camera,renderer,scene,uniforms,reflected}=this
    const w=this.canvas.clientWidth||innerWidth, h=this.canvas.clientHeight||innerHeight
    const aspect=w/h, wide=clamp((aspect-.5)/.95)
    const changed=this.width!==w || this.height!==h
    if (changed) {
      this.width=w; this.height=h
      renderer.setPixelRatio(min(devicePixelRatio,2,sqrt(2500000/(w*h))))
      renderer.setSize(w,h,false)
      camera.aspect=reflected.aspect=aspect
      camera.fov=reflected.fov=mix(44,43,wide)
      camera.updateProjectionMatrix()
      reflected.updateProjectionMatrix()
      uniforms.sun.value.set(mix(-.014,.115,wide),mix(.132,.117,wide),-1).normalize()
    }
    const pitch=mix(.016,.087,wide)
    camera.position.set(mix(67,0,wide)+1.23*sin(.144*t),104+.4*sin(.21*t),mix(112,0,wide))
    camera.rotation.x=-pitch
    const {mesh,box,flush}=this.moving
    mesh.count=0
    uniforms.time.value=t
    this.clouds.position.x=37*sin(.028*t)
    traffic(box,t)
    const loop=(speed,length)=>((speed*t+length*.5)%length-length*.5)/speed
    vessel(box,loop(3.7,601),3.7,41,-332,1.08,0,1)
    vessel(box,loop(1.9,790),1.9,-48,-444,.94,1,-1)
    vessel(box,loop(1.1,1350),1.1,285,-739,3.54,2,-1)
    gulls(box,t)
    flush()
    // A mirrored view supplies physically aligned reflections. Per-cell
    // wave normals break up the image, so this pass can run much more slowly.
    if (changed || abs(t-this.lastMirror)>.68) {
      this.lastMirror=t
      reflected.position.copy(camera.position)
      reflected.position.y*=-1
      reflected.rotation.x=pitch
      reflected.updateMatrixWorld()
      uniforms.mirror.value.multiplyMatrices(reflected.projectionMatrix,reflected.matrixWorldInverse)
      this.ocean.visible=false
      renderer.setRenderTarget(this.image)
      renderer.render(scene,reflected)
      renderer.setRenderTarget(null)
      this.ocean.visible=true
    }
    renderer.render(scene,camera)
  }
}
