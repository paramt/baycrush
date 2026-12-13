const Ds=2818572288e-2,ns=Ds/360;function G0(i,t){return[(-122.41+i/88e3)*ns,(-37.77+t/111e3)*ns]}const Of=Ds*.5,ki=Math.PI/Of;function Si(i,t){return i+Ds*Math.round((t-i)/Ds)}function Pp(i,t,e){return t+=e*.25,t-=e*Math.floor(t/e),t>=e*.5&&(t=e-1-t,i+=e*.5),i-e*Math.floor(i/e)+t*e}class Dp{bearing=0;move(t,e,n){const s=Math.hypot(e,n);if(!s)return;const o=s*ki,r=Math.sin(o),a=Math.cos(o),c=this.bearing,l=Math.cos(c),f=Math.sin(c),h=(e*l-n*f)/s,u=(n*l+e*f)/s,d=-t.z*ki,m=Math.sin(d),g=Math.cos(d),x=h*r,p=a*g+u*r*m,_=a*m-u*r*g,v=p<0?-1:1,b=Math.atan2(x*v,p*v),y=Math.atan2(_,v*Math.hypot(x,p));t.x+=b/ki,t.z=Si(-y/ki,t.z);const M=e/s,T=l+M*h*(a-1),A=-M*r,S=f+M*u*(a-1),E=A*g+S*m,w=A*m-S*g,P=T*Math.cos(b)-E*Math.sin(b),U=(T*Math.sin(b)+E*Math.cos(b))*Math.sin(y)-w*Math.cos(y);this.bearing=Math.atan2(U,P)}distanceSquared(t,e){const n=(e.z-t.z)*ki*.5,s=(e.x-t.x)*ki*.5;return Math.max(0,Math.sin(n)**2+Math.cos(t.z*ki)*Math.cos(e.z*ki)*Math.sin(s)**2)*4/(ki*ki)}constructor(t){this.sites=t.entities.slice(),this.grid=new Array(28800);for(const e of this.sites)if(e.geo={x:e.x,z:e.z,ry:e.ry},!!e.terrain){e.columns=[];for(const n of e.m.parts){const s=Math.floor(120+(e.x+n.x)/(ns*1.5)),o=Math.floor(60+(e.z+n.z)/(ns*1.5)),r=s+240*o;this.grid[r]={owner:e,rgb:n.color,reef:n.y+n.b*.5<0},e.columns.push(r)}}}inundate(t){const e=this.grid,n=[],s=o=>{const r=o%240,a=o+(r>=120?-120:120);return[o+(r===239?-239:1),o+(r===0?239:-1),o<240?a:o-240,o>=e.length-240?a:o+240]};for(const o of this.sites)if(o.dead&&o.columns)for(const r of o.columns){const a=e[r];a.submerged===void 0&&s(r).some(c=>!e[c]||e[c].reef||e[c].submerged<=t)&&(a.submerged=t,n.push(r))}for(let o=0;o<n.length;o++){const r=n[o];for(const a of s(r)){const c=e[a];c?.owner.dead&&c.submerged===void 0&&(c.submerged=e[r].submerged+.045,n.push(a))}}this.breached=!1}step(t){const e=t.player;for(const n of this.sites){if(n.dead)continue;const{x:s,z:o,ry:r}=n.update?n:n.geo,a=Si(s,e.x),c=Si(o,e.z),l=Si(s+Of,e.x),f=Si(Of-o,e.z),h=(a-e.x)**2+(c-e.z)**2>(l-e.x)**2+(f-e.z)**2;n.x=h?l:a,n.z=h?f:c,n.ry=h?-r:r}}}const{floor:nc,max:zl,min:Ip}=Math,Fu=[[1,0],[0,-1],[-1,0],[0,1]];class Lp{beds=new Map;changed=new Set;moving=new Set;removed=new Map;constructor(t){this.ground=t}cleared(t,e){this.removed.has(t)||this.removed.set(t,e)}open(t,e,n,s=!1){const o=this.ground.cellKey(t,e);let r=this.beds.get(o);return r?(s&&(r.hole=!0),r.depth=zl(r.depth,n),r):(r={i:t,j:e,depth:n,hole:s,fill:0,k:o},this.beds.set(o,r),this.changed.add(r),r)}rescale(t){const e=this.beds;this.beds=new Map,this.changed.clear(),this.moving.clear(),this.removed.clear();for(const n of e.values()){const s=nc(n.i/t),o=nc(n.j/t),r=nc(n.depth/t);if(!r&&!n.hole)continue;const a=this.open(s,o,zl(1,r),n.hole);a.fill=zl(n.fill,a.fill),a.check=!0}}step(t){const e=this.ground,n=t.player.d,s=t.t;for(const o of this.removed.values()){const r=Math.sqrt(o.kinds.length),a=e.chunk(o.i/r,o.j/r,n);for(let c=0;c<r*r;c++){if(o.kinds[c]==="water"||a.kinds[c]!=="water")continue;const l=o.i+c%r,f=o.j+nc(c/r);e.cuts.delete(e.cellKey(l,f)),this.open(l,f,1.65,!0)}}if(this.removed.clear(),!(!this.changed.size&&!this.moving.size)){for(const o of this.changed){const{i:r,j:a,k:c}=o;if(o.check){o.check=!1;const l=e.baseWater(r,a,n),f=e.cuts.get(c);if(!l&&(!f||e.surfaceAt((r+.5)*e.pitch,(a+.5)*e.pitch,n)-f.depth*e.pitch>e.sea)){this.beds.delete(c);continue}o.hole=l}if(o.start===void 0){if(!o.fill){let l=!1;for(const[f,h]of Fu){const u=this.beds.get(e.cellKey(r+f,a+h));if(u?u.fill>=.065:e.baseWater(r+f,a+h,n)){l=!0;break}}if(!l)continue}o.start=s-o.fill*.34,this.moving.add(o)}}this.changed.clear();for(const o of this.moving){if(o.fill=Ip(1,(s-o.start)/.34),!o.spread&&o.fill>=.065){o.spread=!0;for(const[r,a]of Fu){const c=this.beds.get(e.cellKey(o.i+r,o.j+a));c&&c.start===void 0&&this.changed.add(c)}}o.fill>=1&&(this.moving.delete(o),o.hole&&this.beds.delete(o.k))}}}}const{floor:Zt,round:Nu,ceil:Cr,min:Ks,max:_n,abs:Fe,cos:Bf,sin:Qs}=Math,Nt=32,Ou=16777216,Bu=(i,t)=>Fe(i)<Ou/2&&Fe(t)<2**28?i+t*Ou:i+","+t;function ya(i,t){let e=Math.imul(i,1492356589)^Math.imul(t,2122675889);return e=Math.imul(e^e>>>15,739982445),(e^e>>>12)>>>0}function W0(i){return typeof i=="string"?parseInt(i.slice(1),16):i}const ku=new Map,ic={r:0,g:0,b:0};function X0(i,t){let e=ku.get(i);if(!e){const n=s=>((s/255+.055)/1.055)**2.4;e={r:n(i>>16),g:n(i>>8&255),b:n(i&255)},ku.set(i,e)}return ic.r=e.r*t,ic.g=e.g*t,ic.b=e.b*t,ic}const Up={cloth:.042,grass:.038,sand:.032,soil:.032,paint:.022,asphalt:.022,stone:.016,water:0};function zp(i,t){if(i!=="block"&&i!=="land")return i;const e=t>>16,n=t>>8&255,s=t&255;return t===6317946||t===4804965?"asphalt":s>e*1.32&&n>e*1.26?"water":n>e*1.08&&n>s?"grass":e>n&&n>s*1.29?i==="block"&&e<225?"paint":"sand":"stone"}function kc(i,t,e){return i==="water"?t<2?3303287:2245207:i==="cloth"&&t===1?e&1?7831643:8423777:i==="sand"&&t===1?11899497:i==="asphalt"||i==="paint"||i==="stone"?t===1?e&2?7433318:6447201:t===2?7231562:5326657:t<2?9724223:t<4?e&2?7819321:8737596:5651504}const Xe={},na={};function Hu(i,t,e,n,s,o,r,a,c,l){const f=s==="water",h=ya(t,e),u=(h&255)/255-.5;let d=-n*r,m=o,g=1;if(r)m=kc(s,r,h),g=(.96+u*.28)/(1+.16*r);else if(f){const p=Qs(t*.33+e*.71+a*1.6)+Qs(e*1.73-t*.13-a*1.4);d+=n*(p>1.2?.075:p<-.8?-.09:0);const _=_n(0,1-Fe(c+l*.55)/(l*.75)),v=_n(0,p-1.47)*(.65+_)*((h&7)<4?1:.17);g=.92+.081*p+u*.1+.085*_+v,v>.39?m=11580840:p>1.78&&(m=8497580)}else if(s==="cloth"){const p=(t^e)&1;d+=n*(p?.022:-.055),g=.96+u*.13+p*.065}else s==="grass"?(d+=n*((h>>9&3)-2)*.063,g=.97+u*.18+((ya(t>>2,e>>2)&3)-1.5)*.032):(d-=n*(s==="sand"?.085:.038)*(h>>11&3),g=1+u*.137);i.y=d;const x=X0(m,g);i.r=x.r,i.g=x.g,i.b=x.b}function Fl(i,t,e,n,s=t.x,o=t.z,r=1){const{i:a,j:c,height:l,colors:f,kinds:h}=i,u=Bf(t.ry),d=Qs(t.ry),m=t.scale/n,g=s/n-a-.5,x=o/n-c-.5;for(const p of e.parts){const _=g+(u*p.x+d*p.z)*m,v=x+r*(u*p.z-d*p.x)*m,b=u*p.cs-d*p.sn,y=d*p.cs+u*p.sn;let M=p.a*.5*m,T=p.c*.5*m;t.terrain==="cloth"&&n<.016&&(M=_n(.5,M),T=_n(.5,T)),t.terrain==="paint"&&n<2&&(M=_n(.5,M),T=_n(.5,T));const A=Fe(b)*M+Fe(y)*T,S=Fe(b)*T+Fe(y)*M,E=_n(0,Cr(_-A-1e-7)),w=Ks(Nt,Cr(_+A-1e-7)),P=_n(0,Cr(v-S-1e-7)),U=Ks(Nt,Cr(v+S-1e-7));if(E>=w||P>=U)continue;const B=t.y+(p.y+p.b*.5)*t.scale,H=W0(p.color),L=zp(t.terrain,H);for(let N=P;N<U;N++)for(let I=E;I<w;I++){const O=N*Nt+I;if(t.regional&&i.city){const W=(a+I+.5)*n,Y=(c+N+.5)*n;if(Y>=-4340&&Y<4079&&W<(Y<1960?4420:1820)&&W>(Y<-2040?-4480:-2450))continue}B<l[O]-1e-8||Fe(b*y)>1e-7&&(Fe((I-_)*b-(N-v)*y)>M||Fe((I-_)*y+(N-v)*b)>T)||(l[O]=B,f[O]=H,h[O]=L)}}}class Fp{chunks=new Map;cuts=new Map;waves=new Map;dug=0;constructor(t){this.city=!!t.coastal,(t.coastal||t.region===1||t.tidal)&&(this.tide=new Lp(this)),this.sources=t.entities.filter(e=>e.terrain),this.globe=!!t.globe,this.sea=t.groundY??0,this.background=W0(t.ground),this.base=t.groundY===void 0?"grass":"water",this.rescale(t.player.d)}rescale(t){const e=.005*2**Zt(Math.log2(t/.04)),n=e/this.pitch;if(n===1)return;const s=this.cuts;this.cellKey=this.globe?(o,r)=>Pp(o,r,Nu(Ds/e)):Bu,this.cuts=new Map;for(const o of s.values()){const r=Zt(o.i/n),a=Zt(o.j/n),c=this.cellKey(r,a),l=Zt(o.depth/n);l&&(this.cuts.get(c)?.depth??0)<l&&this.cuts.set(c,{i:r,j:a,depth:l})}this.pitch=e,(s.size||this.tide?.beds.size)&&this.tide?.rescale(n),this.waves.clear(),this.chunks.clear()}invalidate(t,e=!1){if(this.globe){this.chunks.clear();return}const n=t.m.extent*t.scale,s=this.pitch*Nt;for(const[o,r]of this.chunks){const a=r.i*this.pitch-t.x,c=r.j*this.pitch-t.z;a<=n&&c<=n&&a+s>=-n&&c+s>=-n&&(e&&this.tide?.cleared(o,r),this.chunks.delete(o))}}addSource(t){this.sources.push(t),this.invalidate(t)}removeSource(t){const e=this.sources.indexOf(t);e>=0&&(this.sources[e]=this.sources[this.sources.length-1],this.sources.pop(),this.invalidate(t))}chunk(t,e,n){const s=Bu(t,e),o=this.chunks.get(s);if(o&&n<o.until)return o;this.chunks.size>=160&&this.chunks.delete(this.chunks.keys().next().value);const r=this.pitch,a=r*Nt,c=(t+.5)*a,l=(e+.5)*a,f={city:this.city,i:t*Nt,j:e*Nt,until:1/0,height:new Float64Array(Nt*Nt).fill(this.sea),colors:new Uint32Array(Nt*Nt).fill(this.background),kinds:new Array(Nt*Nt).fill(this.base)};for(const h of this.sources){if(h.dead||n>h.max)continue;const u=h.m.extent*h.scale+a*.5;if(this.globe){const m=Ds*.5;let g=Si(h.geo.x,c),x=Si(h.geo.z,l);Fe(g-c)<=u&&Fe(x-l)<=u&&Fl(f,h,h.m,r,g,x),g=Si(h.geo.x+m,c),x=Si(m-h.geo.z,l),Fe(g-c)<=u&&Fe(x-l)<=u&&Fl(f,h,h.m,r,g,x,-1);continue}if(Fe(h.x-c)>u||Fe(h.z-l)>u)continue;if(n<h.min){f.until=Ks(f.until,h.min);continue}let d=h.m;for(;d.far&&n>=d.farAt;)d=d.far;f.until=Ks(f.until,d.farAt,h.max+Number.EPSILON*h.max),Fl(f,h,d,r)}return this.chunks.set(s,f),f}depth(t,e){const n=this.cellKey(Zt(t/this.pitch),Zt(e/this.pitch)),s=this.tide?.beds.get(n);return s?.fill?s.depth*(1-s.fill)*this.pitch:((this.cuts.get(n)||this.waves.get(n))?.depth??0)*this.pitch}baseWater(t,e,n){const s=this.chunk(Zt(t/Nt),Zt(e/Nt),n);return s.kinds[(e-s.j)*Nt+t-s.i]==="water"}sample(t,e,n,s){const o=Zt(t/this.pitch),r=Zt(e/this.pitch),a=this.chunk(Zt(o/Nt),Zt(r/Nt),n),c=(r-a.j)*Nt+o-a.i,l=this.cellKey(o,r),f=this.tide?.beds.get(l),h=f?f.fill>.06:a.kinds[c]==="water",u=h?0:this.cuts.get(l)?.depth||0;s.water=h,s.rgb=h?this.background:u?kc(a.kinds[c],u,ya(o,r)):a.colors[c],s.h=h?0:(a.height[c]-u*this.pitch)/n}kindAt(t,e,n){const s=Zt(t/this.pitch),o=Zt(e/this.pitch),r=this.tide?.beds.get(this.cellKey(s,o));if(r)return r.fill>.06?"water":"soil";const a=this.chunk(Zt(s/Nt),Zt(o/Nt),n);return a.kinds[(o-a.j)*Nt+s-a.i]}waterAt(t,e,n){return this.kindAt(t,e,n)==="water"}surfaceAt(t,e,n){const s=Zt(t/this.pitch),o=Zt(e/this.pitch),r=this.chunk(Zt(s/Nt),Zt(o/Nt),n);return r.height[(o-r.j)*Nt+s-r.i]}floorAt(t,e,n){const s=Zt(t/this.pitch),o=Zt(e/this.pitch),r=this.tide?.beds.get(this.cellKey(s,o));if(r)return this.sea-r.depth*(1-r.fill)*this.pitch;const a=this.chunk(Zt(s/Nt),Zt(o/Nt),n),c=(o-a.j)*Nt+s-a.i,l=a.kinds[c]==="water"?this.waves:this.cuts;return a.height[c]-(l.get(this.cellKey(s,o))?.depth||0)*this.pitch}step(t,e){const{x:n,z:s,d:o}=t.player;this.rescale(o);for(const[g,x]of this.waves)x.time>t.t||(--x.depth<=0?this.waves.delete(g):x.time+=.085);if(!t.started||e<o*8e-5)return;const r=this.pitch,a=n/r-.5,c=s/r-.5,l=o*.445/r,f=o*.31/r;let h=0,u,d=0,m=1/0;for(let g=Zt(c-l);g<=Cr(c+l);g++)for(let x=Zt(a-l);x<=Cr(a+l);x++){const p=ya(x,g),_=((x-a)**2+(g-c)**2)/(l*l);if(_>1)continue;const v=Nu((1-_)*f+.36+((p&15)/15-.5)*.68);if(v<=0)continue;(!u||x<u.i||x>=u.i+Nt||g<u.j||g>=u.j+Nt)&&(u=this.chunk(Zt(x/Nt),Zt(g/Nt),o));const b=(g-u.j)*Nt+(x-u.i),y=this.cellKey(x,g),M=this.tide?.beds.get(y)?.fill>.06?"water":u.kinds[b],T=M==="water",A=T?this.waves:this.cuts,S=A.get(y);T&&S&&(S.time=t.t+.42);const E=S?.depth||0;if(!(E>=v)&&(A.set(y,{i:x,j:g,depth:v,time:t.t+.42}),!T&&u.height[b]-v*r<this.sea&&this.tide?.open(x,g,v-(u.height[b]-this.sea)/r),d+=v-E,h+=(v-E)*Up[M],_<m&&(this.kind=M,m=_),t.onDig))for(let w=E;w<v;w++)t.onDig((x+.5)*r,u.height[b]-(w+.5)*r,(g+.5)*r,r,w?kc(M,w,p):u.colors[b],w&&!T?"soil":M,t)}this.dug+=d,t.mass+=h*r**3}draw(t,e,n,s,o,r,a){const c=e.player,l=c.d;this.rescale(l);const f=Ks(1,_n(0,(l/this.pitch-10)/6)),h=f*f*(3-2*f),u=this.pitch/l,d=c.x/this.pitch-.5,m=c.z/this.pitch-.5,g=Bf(e.yaw),x=Qs(e.yaw),p=Qs(r),_=Bf(r),v=s*.5/a,b=s*.5,y=u*1.3,M=(b+.32*(_+v*p))/(p-v*_)+1,T=(b-.32*(_-v*p))/(p+v*_)+1,A=o*(b+M*_*v)+1,S=Zt((d-(A*g+T*x)/u)/Nt),E=Zt((d+(A*g+M*x)/u)/Nt),w=Zt((m-(A*x+M*g)/u)/Nt),P=Zt((m+(A*x+T*g)/u)/Nt);for(let U=w;U<=P;U++)for(let B=S;B<=E;B++){const H=((B+.5)*Nt-d)*u,L=((U+.5)*Nt-m)*u,N=u*Nt*.72;if(Fe(H*g+L*x)>A+N||L*g-H*x<-M-N||L*g-H*x>T+N)continue;const I=this.chunk(B,U,l);for(let O=0;O<Nt;O++){const W=I.j+O,Y=(W-m)*u;for(let et=0;et<Nt;et++){const z=I.i+et,q=O*Nt+et,rt=(z-d)*u,j=rt*g+Y*x,J=Y*g-rt*x,ft=(I.height[q]-n)/l,gt=b-((ft-.32)*p+J*_)*v;if(Fe(j)>gt*o+y||Fe((ft-.32)*_-J*p)>gt+y+.56)continue;const _t=this.cellKey(z,W),It=this.tide?.beds.get(_t),te=It?It.fill>.06?"water":"soil":I.kinds[q],F=te==="water",$t=(F?this.waves:this.cuts).get(_t)?.depth||0,Lt=It?F?this.background:6640968:I.colors[q];Hu(Xe,z,W,u,te,Lt,F?0:$t,e.t,j,b);let Tt=ft+Xe.y;if(h>0){const Jt=Zt(z/2),re=Zt(W/2),D=q+(1-(et&1))+(1-(O&1))*Nt,R=I.kinds[D]===te,X=$t&&!F?Zt($t/2):0;Hu(na,Jt,re,2*u,te,R&&!It?I.colors[D]:Lt,X,e.t,j,b),Tt+=(na.y-Xe.y)*h,Xe.r+=(na.r-Xe.r)*h,Xe.g+=(na.g-Xe.g)*h,Xe.b+=(na.b-Xe.b)*h}if(It&&(Tt=(this.sea-n)/l-u*It.depth*(1-It.fill)+(F?Xe.y:0)),F){const Jt=It?Qs(Math.PI*It.fill):0,re=this.waves.get(_t),D=re?_n(0,e.t-re.time+.42):2,R=_n(0,1-D/.78)*Ks(1,$t*.48),X=Ks(1,.62*Jt+.32*R*(1+Qs(z+W*.7+D*12)));Tt+=u*(.25*Jt+R*(.38*Qs(D*10)-.16)),Xe.r+=(.62-Xe.r)*X,Xe.g+=(.78-Xe.g)*X,Xe.b+=(.76-Xe.b)*X}let lt=Xe;const Qt=F?this.waves:this.cuts,bt=Qt.size?_n(Qt.get(this.cellKey(z+1,W))?.depth||0,Qt.get(this.cellKey(z-1,W))?.depth||0,Qt.get(this.cellKey(z,W+1))?.depth||0,Qt.get(this.cellKey(z,W-1))?.depth||0)-$t:0;let Ft;if(It||F||et===0||O===0||et===Nt-1||O===Nt-1)Ft=_n(.55,Tt+1);else{const Jt=I.height,re=Ks(Jt[q-1],Jt[q+1],Jt[q-Nt],Jt[q+Nt]),D=I.kinds[q-1]!==te||I.kinds[q+1]!==te||I.kinds[q-Nt]!==te||I.kinds[q+Nt]!==te;Ft=_n(D?.5:0,(Jt[q]-re)/l+(_n(0,bt)+.53)*u)}if(bt>1&&!F){const Jt=te==="cloth"&&!$t?.26*u:u;t.cube(rt,Tt-.5*Jt,Y,u,Jt,u,lt),Tt-=Jt,Ft-=Jt,lt=X0(kc(te,$t+1,ya(z,W)),.74)}t.cube(rt,Tt-.5*Ft,Y,u,Ft,u,lt)}}}}}const{abs:Ln,cos:kf,sin:Hf,max:Vo,min:Pa,ceil:Np}=Math,Op=new Set(["Golden Gate Bridge","Bay Bridge","East Span","Dumbarton Bridge","San Mateo Bridge"]),Bp=new Set(["Office Tower","Apartment House","Apartments","Warehouse","Palace of Fine Arts","Coit Tower","Transamerica Pyramid","Salesforce Tower","Chinatown","City Hall","Conservatory","Oracle Park","Sutro Tower","Ferry Building","Alcatraz","Pier 39","Wharf"]),kp=new Set(["San Francisco","Alcatraz","Port of Oakland","Point Bonita","Yerba Buena","Half Moon Bay","Treasure Island","Oakland","Alameda","Berkeley"]);function Hp(i,t){if(t>1)return;const e=()=>i.model(),n=new Map;for(const o of i.food){if(o.children)for(const a of o.children)n.has(a)||n.set(a,[]),n.get(a).push(o);if(o.terrain||o.update||o.fracture||!o.m.parts.length)continue;const r=Op.has(o.name);!r&&!o.breakable&&!(t===0?Bp:kp).has(o.name)||(o.fracture={make:e,bridge:r,whole:o.size})}function s(o,r){const a=n.get(o);if(a)for(const c of a){const l=c.fracture??={group:new Set};!l.group||l.group.has(r)||(l.group.add(r),s(c,r))}}for(const o of i.food)o.fracture?.whole&&s(o,o)}function Vp(i){let t=1/0,e=-1/0,n=1/0,s=-1/0;for(const o of i.parts){const r=(Ln(o.cs)*o.a+Ln(o.sn)*o.c)*.5,a=(Ln(o.sn)*o.a+Ln(o.cs)*o.c)*.5;t=Pa(t,o.x-r),e=Vo(e,o.x+r),n=Pa(n,o.z-a),s=Vo(s,o.z+a)}return{x0:t,x1:e,z0:n,z1:s,x:(t+e)*.5,z:(n+s)*.5,w:e-t,h:s-n}}function Gp(i,t,e,n){for(const s of i.parts){const o=t-s.x,r=e-s.z,a=Vo(0,Ln(o*s.cs-r*s.sn)-s.a*.5),c=Vo(0,Ln(o*s.sn+r*s.cs)-s.c*.5);if(a*a+c*c<=n*n)return!0}return!1}function Vu(i,t){const e=[];for(const r of i.parts){const a=t==="x"?r.x:t==="z"?r.z:r.y,c=(t==="x"?r.a:t==="z"?r.c:r.b)*.5,l=t==="x"?r.y:r.x,f=(t==="x"?r.b:r.a)*.5,h=t==="z"?r.y:r.z,u=(t==="z"?r.b:r.c)*.5,d={x0:l-f,x1:l+f,z0:h-u,z1:h+u};e.push([a-c,d,!0],[a+c,d,!1])}e.sort((r,a)=>r[0]-a[0]);const n=new Set;let s=0,o=0;for(const[r,a,c]of e)r>o&&n.size&&(s+=(r-o)*Wp(n)),c?n.add(a):n.delete(a),o=r;return s}function Wp(i){const t=Array.from(i).sort((o,r)=>o.z0-r.z0),e=[];for(const o of t)e.push(o.x0,o.x1);e.sort((o,r)=>o-r);let n=0,s=e[0];for(const o of e){if(o===s)continue;let r=-1/0;for(const a of t)a.x0>=o||a.x1<=s||a.z1<=r||(n+=(o-s)*(a.z1-Vo(r,a.z0)),r=a.z1);s=o}return n}function Xp(i,t,e,n){const s=t?i.x:i.z,o=t?i.z:i.x,r=t?i.cs:-i.sn,a=t?i.sn:i.cs,c=Ln(r)*i.a,l=Ln(a)*i.c,f=s-(c+l)*.5,h=[f,f+c,f+l,f+c+l];e>f&&e<f+c+l&&h.push(e),h.sort((m,g)=>m-g);const u=Ln(i.a*.5/a),d=Ln(i.c*.5/r);for(let m=1;m<h.length;m++){const g=h[m-1],x=h[m],p=Np(28*(x-g)/(c+l));for(let _=0;_<p;_++){const v=(x-g)/p,b=g+v*(_+.5),y=t?b-s:s-b,M=r*y/a,T=-a*y/r,A=Vo(M-u,T-d),S=Pa(M+u,T+d);n(b-v*.5,b+v*.5,o+(A+S)*.5,S-A)}}}function q0(i,t,e,n,s){const o=[i(),i()];for(const r of t.parts){const a=(u,d,m,g)=>{if(!(g<=0))for(let x=0;x<2;x++){const p=x?Vo(u,n):u,_=x?d:Pa(d,n);if(_-p<1e-9)continue;const v=(p+_)*.5-s[x];o[x].box(e?v:m,r.y,e?m:v,e?_-p:g,r.b,e?g:_-p,r.color)}};if(Ln(r.cs*r.sn)>1e-7){Xp(r,e,n,a);continue}const c=e?r.x:r.z,l=e?r.z:r.x,f=e===Ln(r.cs)>.5,h=(f?r.a:r.c)*.5;a(c-h,c+h,l,f?r.c:r.a)}if(t.far){const r=q0(i,t.far,e,n,s);for(let a=0;a<2;a++)r[a].parts.length&&(o[a].farAt=t.farAt,o[a].far=r[a])}return o}function qp(i,t,e,n,s,o){const r=i.x+e*s,a=i.z+n*s,c=f=>(f.x-r)*e+(f.z-a)*n,l=[];for(const f of i.children||[]){if(f.dead)continue;if(c(f)>=0){(t.children??=[]).push(f);continue}l.push(f);const h=f.update;if(!h)continue;const u=Pa(o*.1,f.m.extent*f.scale),d=o-2*u;f.update=(m,g,x,p)=>{h(m,g,x,p);const _=c(m),v=-u-((-_-u)%d+d)%d-_;m.x+=e*v,m.z+=n*v}}i.children&&(i.children=l)}function $p(i,t,e,n){const s=i.fracture,o=e?t.x:t.z,r=(e?t.w:t.h)*.25,a=[o-r,o+r],c=q0(s.make,i.m,e,o,a);if(i.m.lattice)for(const A of c)A.lattice=!0;const l=s.bridge?e?"x":"z":"y",f=n>0?1:0,h=1-f,u=Vu(c[f],l),d=Vu(c[h],l);if(!u||!d)return null;const m=u/(u+d),g=s.whole*.5,x=i.gain*8,p=e?kf(i.ry):Hf(i.ry),_=e?-Hf(i.ry):kf(i.ry),v=p*n,b=_*n,y=a[f]*i.scale,M=a[h]*i.scale,T={m:c[f],size:g,gain:x*m,x:i.x+y*p,z:i.z+y*_,y:i.y,ry:i.ry,scale:i.scale,min:i.min,max:i.max,radius:0,name:s.bridge?i.name+" span":"Half of "+i.name,partial:!0,dead:!1};return s.bridge&&qp(i,T,v,b,n*o*i.scale,r*2*i.scale),s.cut={nx:v,nz:b,reach:r*i.scale*.68,x:i.x,z:i.z,radius:i.m.extent*i.scale},i.m=c[h],i.x+=M*p,i.z+=M*_,i.size=g,i.radius*=.5,i.gain=x*(1-m),s.locked=!0,T}function Yp(i,t){const e=t.fracture,n=i.player;if(e.group){if(n.d<t.size||(n.x-t.x)**2+(n.z-t.z)**2>(n.d*.5+t.radius)**2)return null;for(const g of e.group)if(!g.dead&&(g.fracture.locked||n.d<g.fracture.whole))return null;return t}if(n.d<e.whole*.5)return null;const s=n.x-t.x,o=n.z-t.z,r=n.d*.5,a=s*s+o*o<=(t.m.extent*t.scale+r)**2;if(e.locked){const g=e.cut;if(s*g.nx+o*g.nz>g.reach&&(n.x-g.x)**2+(n.z-g.z)**2<=(r+g.radius)**2)return null;e.locked=!1}if(!a)return null;const c=kf(t.ry),l=Hf(t.ry),f=(s*c-o*l)/t.scale,h=(s*l+o*c)/t.scale;if(!Gp(t.m,f,h,r/t.scale))return null;if(e.cut||n.d>=e.whole)return t;const u=Vp(t.m),d=e.bridge?u.w>u.h:Ln(f-u.x)*u.h>Ln(h-u.z)*u.w,m=d?f-u.x:h-u.z;return $p(t,u,d,m<0?-1:1)}const Go=(i,t,e)=>Math.max(t,Math.min(i,e));function jn(i){return()=>(i=Math.imul(1664525,i)+1013904223>>>0,i/4294967296)}function jp(i){const[t,e]=i<1?[i*100,"cm"]:i<1e3?[i,"m"]:[i/1e3,"km"];return(t<10?Math.floor(t*10)/10:Math.floor(t)).toLocaleString("en-US")+" "+e}class Kp{parts=[];extent=0;top=0;bottom=0;farAt=1/0;box(t,e,n,s,o,r,a,c=0){const l=Math.cos(c),f=Math.sin(c);return this.parts.push({x:t,y:e,z:n,a:s,b:o,c:r,color:a,cs:l,sn:f}),this.extent=Math.max(this.extent,Math.hypot(t,n)+.5*Math.hypot(s,r)),this.top=Math.max(this.top,e+o/2),this.bottom=Math.min(this.bottom,e-o/2),this}}function $0(i,t){if(!i.dead&&(i.dead=!0,t&&t.push(i),i.children))for(const e of i.children)$0(e,t)}class Y0{entities=[];movers=[];food=[];ground="#80c362";yaw=0;pace=()=>3.8;height=()=>0;start=[0,0];t=0;count=0;started=!1;finished=!1;random=jn(4031);constructor(t,e,n){this.player={x:0,z:0,d:e,vx:0,vz:0},this.end=n,this.mass=e**3,t(this),this.player.x=this.start[0],this.player.z=this.start[1],this.goal&&(this.end=this.goal.size),this.ground!==null&&(this.terrain=new Fp(this)),this.step(0,0,0)}setup(t){Object.assign(this,t)}model(){return new Kp}box(t,e,n,s,o,r,a,c=0){return this.add(this.model().box(0,0,0,s,o,r,a),{x:t,y:e,z:n,ry:c})}add(t,e={}){const n={m:t,x:0,y:0,z:0,ry:0,scale:1,min:0,max:1/0,size:0,gain:1,radius:(e.size||0)*.15,hidden:!1,dead:!1,...e};return this.entities.push(n),n.update&&this.movers.push(n),n.size>0&&this.food.push(n),n.goal&&(this.goal=n),n}retire(t){if(t.size)for(const e of[this.entities,this.food,this.movers]){let n=0;for(const s of e)t.has(s)||(e[n++]=s);e.length=n}}eat(t){const e=t.children?[]:null;if($0(t,e),this.terrain)if(this.globe&&t.terrain&&(this.globe.breached=!0),e)for(const n of e)n.terrain&&this.terrain.invalidate(n,!0);else t.terrain&&this.terrain.invalidate(t,!0);this.mass+=.65*t.gain*t.size**3,this.count++,t===this.earth&&(this.eclipse=this.t),this.response?.eaten(this,t),this.onEat?.(t,e,this),t.goal&&(this.finished=!0)}step(t,e,n){if(this.finished)return;const s=this.player,o=s.d;this.t+=n,(t||e)&&(this.started=!0);const r=1-Math.exp(-n*15/(this.escape?.speed??1)),a=this.pace(o)/Math.max(1,Math.hypot(t,e));s.vx+=(t*a-s.vx)*r,s.vz+=(e*a-s.vz)*r;const c=s.vx*o*n/(this.mx??1),l=s.vz*o*n/(this.mz??1);this.globe?this.globe.move(s,c,l):(s.x+=c,s.z+=l);for(const u of this.movers)u.dead||u.update(u,this.t,n,o);this.terrain&&this.terrain.step(this,this.escape?.airborne?0:Math.hypot(c,l)),this.explore?.step(this,n),this.response?.step(this,n),this.started&&!this.globeContact&&!this.escape?.airborne&&this.collect(),this.terrain?.tide?.step(this);const f=(Math.cbrt(this.mass)-o)*(1-Math.exp(-6.4*n)),h=this.region===1&&o>=this.end*.3?.35:!this.goal&&o>=this.end*.68?.47:.78;s.d+=Math.min(f,o*Math.expm1(h*n)),this.heading&&(this.yaw=this.heading(s.d)),this.escape?s.d=Math.min(s.d,this.end):!this.goal&&s.d>=this.end&&(this.finished=!0)}collect(){const t=this.player,e=t.d;for(const n of this.food){if(n.dead||n.hidden||e<n.min)continue;if(n.fracture){const a=Yp(this,n);a&&this.eat(a);continue}if(n.size>e)continue;const s=n.x-t.x,o=n.z-t.z;if((this.globe?this.globe.distanceSquared(t,n):s*s+o*o)<=(e*.5+n.radius)**2&&(this.eat(n),this.finished))break}this.globe?.breached&&this.globe.inundate(this.t)}}const eu="180",Zp=0,Gu=1,Jp=2,j0=1,K0=2,xs=3,co=0,Mn=1,bs=2,io=0,Lr=1,Da=2,Wu=3,Xu=4,Qp=5,wo=100,t2=101,e2=102,n2=103,i2=104,s2=200,o2=201,r2=202,a2=203,Vf=204,Gf=205,c2=206,l2=207,f2=208,h2=209,u2=210,d2=211,p2=212,m2=213,x2=214,Wf=0,Xf=1,qf=2,Gr=3,$f=4,Yf=5,jf=6,Kf=7,nu=0,g2=1,_2=2,so=0,v2=1,b2=2,M2=3,y2=4,S2=5,E2=6,T2=7,Z0=300,Wr=301,Xr=302,Zf=303,Jf=304,pl=306,Qf=1e3,Lo=1001,th=1002,qn=1003,A2=1004,sc=1005,ci=1006,Nl=1007,Uo=1008,is=1009,J0=1010,Q0=1011,Ia=1012,iu=1013,Wo=1014,Zi=1015,ja=1016,su=1017,ou=1018,La=1020,t1=35902,e1=35899,n1=1021,i1=1022,Ai=1023,Ua=1026,za=1027,ru=1028,au=1029,s1=1030,cu=1031,lu=1033,Hc=33776,Vc=33777,Gc=33778,Wc=33779,eh=35840,nh=35841,ih=35842,sh=35843,oh=36196,rh=37492,ah=37496,ch=37808,lh=37809,fh=37810,hh=37811,uh=37812,dh=37813,ph=37814,mh=37815,xh=37816,gh=37817,_h=37818,vh=37819,bh=37820,Mh=37821,yh=36492,Sh=36494,Eh=36495,Th=36283,Ah=36284,Rh=36285,Ch=36286,R2=3200,C2=3201,o1=0,w2=1,to="",wn="srgb",qr="srgb-linear",Kc="linear",ce="srgb",er=7680,qu=519,P2=512,D2=513,I2=514,r1=515,L2=516,U2=517,z2=518,F2=519,wh=35044,Zs=35048,$u="300 es",Ji=2e3,Zc=2001;class Jr{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){const n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){const n=this._listeners;if(n===void 0)return;const s=n[t];if(s!==void 0){const o=s.indexOf(e);o!==-1&&s.splice(o,1)}}dispatchEvent(t){const e=this._listeners;if(e===void 0)return;const n=e[t.type];if(n!==void 0){t.target=this;const s=n.slice(0);for(let o=0,r=s.length;o<r;o++)s[o].call(this,t);t.target=null}}}const Je=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let Yu=1234567;const Sa=Math.PI/180,Fa=180/Math.PI;function Ts(){const i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Je[i&255]+Je[i>>8&255]+Je[i>>16&255]+Je[i>>24&255]+"-"+Je[t&255]+Je[t>>8&255]+"-"+Je[t>>16&15|64]+Je[t>>24&255]+"-"+Je[e&63|128]+Je[e>>8&255]+"-"+Je[e>>16&255]+Je[e>>24&255]+Je[n&255]+Je[n>>8&255]+Je[n>>16&255]+Je[n>>24&255]).toLowerCase()}function Kt(i,t,e){return Math.max(t,Math.min(e,i))}function fu(i,t){return(i%t+t)%t}function N2(i,t,e,n,s){return n+(i-t)*(s-n)/(e-t)}function O2(i,t,e){return i!==t?(e-i)/(t-i):0}function Ea(i,t,e){return(1-e)*i+e*t}function B2(i,t,e,n){return Ea(i,t,1-Math.exp(-e*n))}function k2(i,t=1){return t-Math.abs(fu(i,t*2)-t)}function H2(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*(3-2*i))}function V2(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*i*(i*(i*6-15)+10))}function G2(i,t){return i+Math.floor(Math.random()*(t-i+1))}function W2(i,t){return i+Math.random()*(t-i)}function X2(i){return i*(.5-Math.random())}function q2(i){i!==void 0&&(Yu=i);let t=Yu+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function $2(i){return i*Sa}function Y2(i){return i*Fa}function j2(i){return(i&i-1)===0&&i!==0}function K2(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function Z2(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function J2(i,t,e,n,s){const o=Math.cos,r=Math.sin,a=o(e/2),c=r(e/2),l=o((t+n)/2),f=r((t+n)/2),h=o((t-n)/2),u=r((t-n)/2),d=o((n-t)/2),m=r((n-t)/2);switch(s){case"XYX":i.set(a*f,c*h,c*u,a*l);break;case"YZY":i.set(c*u,a*f,c*h,a*l);break;case"ZXZ":i.set(c*h,c*u,a*f,a*l);break;case"XZX":i.set(a*f,c*m,c*d,a*l);break;case"YXY":i.set(c*d,a*f,c*m,a*l);break;case"ZYZ":i.set(c*m,c*d,a*f,a*l);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function Ei(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function oe(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}const ye={DEG2RAD:Sa,RAD2DEG:Fa,generateUUID:Ts,clamp:Kt,euclideanModulo:fu,mapLinear:N2,inverseLerp:O2,lerp:Ea,damp:B2,pingpong:k2,smoothstep:H2,smootherstep:V2,randInt:G2,randFloat:W2,randFloatSpread:X2,seededRandom:q2,degToRad:$2,radToDeg:Y2,isPowerOfTwo:j2,ceilPowerOfTwo:K2,floorPowerOfTwo:Z2,setQuaternionFromProperEuler:J2,normalize:oe,denormalize:Ei};class qt{constructor(t=0,e=0){qt.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Kt(this.x,t.x,e.x),this.y=Kt(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=Kt(this.x,t,e),this.y=Kt(this.y,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Kt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(Kt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const n=Math.cos(e),s=Math.sin(e),o=this.x-t.x,r=this.y-t.y;return this.x=o*n-r*s+t.x,this.y=o*s+r*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Ka{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,o,r,a){let c=n[s+0],l=n[s+1],f=n[s+2],h=n[s+3];const u=o[r+0],d=o[r+1],m=o[r+2],g=o[r+3];if(a===0){t[e+0]=c,t[e+1]=l,t[e+2]=f,t[e+3]=h;return}if(a===1){t[e+0]=u,t[e+1]=d,t[e+2]=m,t[e+3]=g;return}if(h!==g||c!==u||l!==d||f!==m){let x=1-a;const p=c*u+l*d+f*m+h*g,_=p>=0?1:-1,v=1-p*p;if(v>Number.EPSILON){const y=Math.sqrt(v),M=Math.atan2(y,p*_);x=Math.sin(x*M)/y,a=Math.sin(a*M)/y}const b=a*_;if(c=c*x+u*b,l=l*x+d*b,f=f*x+m*b,h=h*x+g*b,x===1-a){const y=1/Math.sqrt(c*c+l*l+f*f+h*h);c*=y,l*=y,f*=y,h*=y}}t[e]=c,t[e+1]=l,t[e+2]=f,t[e+3]=h}static multiplyQuaternionsFlat(t,e,n,s,o,r){const a=n[s],c=n[s+1],l=n[s+2],f=n[s+3],h=o[r],u=o[r+1],d=o[r+2],m=o[r+3];return t[e]=a*m+f*h+c*d-l*u,t[e+1]=c*m+f*u+l*h-a*d,t[e+2]=l*m+f*d+a*u-c*h,t[e+3]=f*m-a*h-c*u-l*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const n=t._x,s=t._y,o=t._z,r=t._order,a=Math.cos,c=Math.sin,l=a(n/2),f=a(s/2),h=a(o/2),u=c(n/2),d=c(s/2),m=c(o/2);switch(r){case"XYZ":this._x=u*f*h+l*d*m,this._y=l*d*h-u*f*m,this._z=l*f*m+u*d*h,this._w=l*f*h-u*d*m;break;case"YXZ":this._x=u*f*h+l*d*m,this._y=l*d*h-u*f*m,this._z=l*f*m-u*d*h,this._w=l*f*h+u*d*m;break;case"ZXY":this._x=u*f*h-l*d*m,this._y=l*d*h+u*f*m,this._z=l*f*m+u*d*h,this._w=l*f*h-u*d*m;break;case"ZYX":this._x=u*f*h-l*d*m,this._y=l*d*h+u*f*m,this._z=l*f*m-u*d*h,this._w=l*f*h+u*d*m;break;case"YZX":this._x=u*f*h+l*d*m,this._y=l*d*h+u*f*m,this._z=l*f*m-u*d*h,this._w=l*f*h-u*d*m;break;case"XZY":this._x=u*f*h-l*d*m,this._y=l*d*h-u*f*m,this._z=l*f*m+u*d*h,this._w=l*f*h+u*d*m;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+r)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,n=e[0],s=e[4],o=e[8],r=e[1],a=e[5],c=e[9],l=e[2],f=e[6],h=e[10],u=n+a+h;if(u>0){const d=.5/Math.sqrt(u+1);this._w=.25/d,this._x=(f-c)*d,this._y=(o-l)*d,this._z=(r-s)*d}else if(n>a&&n>h){const d=2*Math.sqrt(1+n-a-h);this._w=(f-c)/d,this._x=.25*d,this._y=(s+r)/d,this._z=(o+l)/d}else if(a>h){const d=2*Math.sqrt(1+a-n-h);this._w=(o-l)/d,this._x=(s+r)/d,this._y=.25*d,this._z=(c+f)/d}else{const d=2*Math.sqrt(1+h-n-a);this._w=(r-s)/d,this._x=(o+l)/d,this._y=(c+f)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Kt(this.dot(t),-1,1)))}rotateTowards(t,e){const n=this.angleTo(t);if(n===0)return this;const s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const n=t._x,s=t._y,o=t._z,r=t._w,a=e._x,c=e._y,l=e._z,f=e._w;return this._x=n*f+r*a+s*l-o*c,this._y=s*f+r*c+o*a-n*l,this._z=o*f+r*l+n*c-s*a,this._w=r*f-n*a-s*c-o*l,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);const n=this._x,s=this._y,o=this._z,r=this._w;let a=r*t._w+n*t._x+s*t._y+o*t._z;if(a<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,a=-a):this.copy(t),a>=1)return this._w=r,this._x=n,this._y=s,this._z=o,this;const c=1-a*a;if(c<=Number.EPSILON){const d=1-e;return this._w=d*r+e*this._w,this._x=d*n+e*this._x,this._y=d*s+e*this._y,this._z=d*o+e*this._z,this.normalize(),this}const l=Math.sqrt(c),f=Math.atan2(l,a),h=Math.sin((1-e)*f)/l,u=Math.sin(e*f)/l;return this._w=r*h+this._w*u,this._x=n*h+this._x*u,this._y=s*h+this._y*u,this._z=o*h+this._z*u,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),o=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),o*Math.sin(e),o*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class ${constructor(t=0,e=0,n=0){$.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(ju.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(ju.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,n=this.y,s=this.z,o=t.elements;return this.x=o[0]*e+o[3]*n+o[6]*s,this.y=o[1]*e+o[4]*n+o[7]*s,this.z=o[2]*e+o[5]*n+o[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,n=this.y,s=this.z,o=t.elements,r=1/(o[3]*e+o[7]*n+o[11]*s+o[15]);return this.x=(o[0]*e+o[4]*n+o[8]*s+o[12])*r,this.y=(o[1]*e+o[5]*n+o[9]*s+o[13])*r,this.z=(o[2]*e+o[6]*n+o[10]*s+o[14])*r,this}applyQuaternion(t){const e=this.x,n=this.y,s=this.z,o=t.x,r=t.y,a=t.z,c=t.w,l=2*(r*s-a*n),f=2*(a*e-o*s),h=2*(o*n-r*e);return this.x=e+c*l+r*h-a*f,this.y=n+c*f+a*l-o*h,this.z=s+c*h+o*f-r*l,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,n=this.y,s=this.z,o=t.elements;return this.x=o[0]*e+o[4]*n+o[8]*s,this.y=o[1]*e+o[5]*n+o[9]*s,this.z=o[2]*e+o[6]*n+o[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Kt(this.x,t.x,e.x),this.y=Kt(this.y,t.y,e.y),this.z=Kt(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=Kt(this.x,t,e),this.y=Kt(this.y,t,e),this.z=Kt(this.z,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Kt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const n=t.x,s=t.y,o=t.z,r=e.x,a=e.y,c=e.z;return this.x=s*c-o*a,this.y=o*r-n*c,this.z=n*a-s*r,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Ol.copy(this).projectOnVector(t),this.sub(Ol)}reflect(t){return this.sub(Ol.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(Kt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){const s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const Ol=new $,ju=new Ka;class Wt{constructor(t,e,n,s,o,r,a,c,l){Wt.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,o,r,a,c,l)}set(t,e,n,s,o,r,a,c,l){const f=this.elements;return f[0]=t,f[1]=s,f[2]=a,f[3]=e,f[4]=o,f[5]=c,f[6]=n,f[7]=r,f[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,s=e.elements,o=this.elements,r=n[0],a=n[3],c=n[6],l=n[1],f=n[4],h=n[7],u=n[2],d=n[5],m=n[8],g=s[0],x=s[3],p=s[6],_=s[1],v=s[4],b=s[7],y=s[2],M=s[5],T=s[8];return o[0]=r*g+a*_+c*y,o[3]=r*x+a*v+c*M,o[6]=r*p+a*b+c*T,o[1]=l*g+f*_+h*y,o[4]=l*x+f*v+h*M,o[7]=l*p+f*b+h*T,o[2]=u*g+d*_+m*y,o[5]=u*x+d*v+m*M,o[8]=u*p+d*b+m*T,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[1],s=t[2],o=t[3],r=t[4],a=t[5],c=t[6],l=t[7],f=t[8];return e*r*f-e*a*l-n*o*f+n*a*c+s*o*l-s*r*c}invert(){const t=this.elements,e=t[0],n=t[1],s=t[2],o=t[3],r=t[4],a=t[5],c=t[6],l=t[7],f=t[8],h=f*r-a*l,u=a*c-f*o,d=l*o-r*c,m=e*h+n*u+s*d;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);const g=1/m;return t[0]=h*g,t[1]=(s*l-f*n)*g,t[2]=(a*n-s*r)*g,t[3]=u*g,t[4]=(f*e-s*c)*g,t[5]=(s*o-a*e)*g,t[6]=d*g,t[7]=(n*c-l*e)*g,t[8]=(r*e-n*o)*g,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,o,r,a){const c=Math.cos(o),l=Math.sin(o);return this.set(n*c,n*l,-n*(c*r+l*a)+r+t,-s*l,s*c,-s*(-l*r+c*a)+a+e,0,0,1),this}scale(t,e){return this.premultiply(Bl.makeScale(t,e)),this}rotate(t){return this.premultiply(Bl.makeRotation(-t)),this}translate(t,e){return this.premultiply(Bl.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const Bl=new Wt;function a1(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function Jc(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Q2(){const i=Jc("canvas");return i.style.display="block",i}const Ku={};function Na(i){i in Ku||(Ku[i]=!0,console.warn(i))}function tm(i,t,e){return new Promise(function(n,s){function o(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(o,e);break;default:n()}}setTimeout(o,e)})}const Zu=new Wt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Ju=new Wt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function em(){const i={enabled:!0,workingColorSpace:qr,spaces:{},convert:function(s,o,r){return this.enabled===!1||o===r||!o||!r||(this.spaces[o].transfer===ce&&(s.r=As(s.r),s.g=As(s.g),s.b=As(s.b)),this.spaces[o].primaries!==this.spaces[r].primaries&&(s.applyMatrix3(this.spaces[o].toXYZ),s.applyMatrix3(this.spaces[r].fromXYZ)),this.spaces[r].transfer===ce&&(s.r=Ur(s.r),s.g=Ur(s.g),s.b=Ur(s.b))),s},workingToColorSpace:function(s,o){return this.convert(s,this.workingColorSpace,o)},colorSpaceToWorking:function(s,o){return this.convert(s,o,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===to?Kc:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,o=this.workingColorSpace){return s.fromArray(this.spaces[o].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,o,r){return s.copy(this.spaces[o].toXYZ).multiply(this.spaces[r].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,o){return Na("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),i.workingToColorSpace(s,o)},toWorkingColorSpace:function(s,o){return Na("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),i.colorSpaceToWorking(s,o)}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[qr]:{primaries:t,whitePoint:n,transfer:Kc,toXYZ:Zu,fromXYZ:Ju,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:wn},outputColorSpaceConfig:{drawingBufferColorSpace:wn}},[wn]:{primaries:t,whitePoint:n,transfer:ce,toXYZ:Zu,fromXYZ:Ju,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:wn}}}),i}const ne=em();function As(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Ur(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}let nr;class nm{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{nr===void 0&&(nr=Jc("canvas")),nr.width=t.width,nr.height=t.height;const s=nr.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),n=nr}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=Jc("canvas");e.width=t.width,e.height=t.height;const n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);const s=n.getImageData(0,0,t.width,t.height),o=s.data;for(let r=0;r<o.length;r++)o[r]=As(o[r]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){const e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(As(e[n]/255)*255):e[n]=As(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let im=0;class hu{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:im++}),this.uuid=Ts(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){const e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):e instanceof VideoFrame?t.set(e.displayHeight,e.displayWidth,0):e!==null?t.set(e.width,e.height,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let o;if(Array.isArray(s)){o=[];for(let r=0,a=s.length;r<a;r++)s[r].isDataTexture?o.push(kl(s[r].image)):o.push(kl(s[r]))}else o=kl(s);n.url=o}return e||(t.images[this.uuid]=n),n}}function kl(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?nm.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let sm=0;const Hl=new $;class on extends Jr{constructor(t=on.DEFAULT_IMAGE,e=on.DEFAULT_MAPPING,n=Lo,s=Lo,o=ci,r=Uo,a=Ai,c=is,l=on.DEFAULT_ANISOTROPY,f=to){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:sm++}),this.uuid=Ts(),this.name="",this.source=new hu(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=o,this.minFilter=r,this.anisotropy=l,this.format=a,this.internalFormat=null,this.type=c,this.offset=new qt(0,0),this.repeat=new qt(1,1),this.center=new qt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Wt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=f,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(Hl).x}get height(){return this.source.getSize(Hl).y}get depth(){return this.source.getSize(Hl).z}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(const e in t){const n=t[e];if(n===void 0){console.warn(`THREE.Texture.setValues(): parameter '${e}' has value of undefined.`);continue}const s=this[e];if(s===void 0){console.warn(`THREE.Texture.setValues(): property '${e}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[e]=n}}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Z0)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Qf:t.x=t.x-Math.floor(t.x);break;case Lo:t.x=t.x<0?0:1;break;case th:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Qf:t.y=t.y-Math.floor(t.y);break;case Lo:t.y=t.y<0?0:1;break;case th:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}on.DEFAULT_IMAGE=null;on.DEFAULT_MAPPING=Z0;on.DEFAULT_ANISOTROPY=1;class Te{constructor(t=0,e=0,n=0,s=1){Te.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,n=this.y,s=this.z,o=this.w,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s+r[12]*o,this.y=r[1]*e+r[5]*n+r[9]*s+r[13]*o,this.z=r[2]*e+r[6]*n+r[10]*s+r[14]*o,this.w=r[3]*e+r[7]*n+r[11]*s+r[15]*o,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,s,o;const c=t.elements,l=c[0],f=c[4],h=c[8],u=c[1],d=c[5],m=c[9],g=c[2],x=c[6],p=c[10];if(Math.abs(f-u)<.01&&Math.abs(h-g)<.01&&Math.abs(m-x)<.01){if(Math.abs(f+u)<.1&&Math.abs(h+g)<.1&&Math.abs(m+x)<.1&&Math.abs(l+d+p-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const v=(l+1)/2,b=(d+1)/2,y=(p+1)/2,M=(f+u)/4,T=(h+g)/4,A=(m+x)/4;return v>b&&v>y?v<.01?(n=0,s=.707106781,o=.707106781):(n=Math.sqrt(v),s=M/n,o=T/n):b>y?b<.01?(n=.707106781,s=0,o=.707106781):(s=Math.sqrt(b),n=M/s,o=A/s):y<.01?(n=.707106781,s=.707106781,o=0):(o=Math.sqrt(y),n=T/o,s=A/o),this.set(n,s,o,e),this}let _=Math.sqrt((x-m)*(x-m)+(h-g)*(h-g)+(u-f)*(u-f));return Math.abs(_)<.001&&(_=1),this.x=(x-m)/_,this.y=(h-g)/_,this.z=(u-f)/_,this.w=Math.acos((l+d+p-1)/2),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Kt(this.x,t.x,e.x),this.y=Kt(this.y,t.y,e.y),this.z=Kt(this.z,t.z,e.z),this.w=Kt(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=Kt(this.x,t,e),this.y=Kt(this.y,t,e),this.z=Kt(this.z,t,e),this.w=Kt(this.w,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Kt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class om extends Jr{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:ci,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new Te(0,0,t,e),this.scissorTest=!1,this.viewport=new Te(0,0,t,e);const s={width:t,height:e,depth:n.depth},o=new on(s);this.textures=[];const r=n.count;for(let a=0;a<r;a++)this.textures[a]=o.clone(),this.textures[a].isRenderTargetTexture=!0,this.textures[a].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview}_setTextureOptions(t={}){const e={minFilter:ci,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),t!==null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let s=0,o=this.textures.length;s<o;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=n,this.textures[s].isArrayTexture=this.textures[s].image.depth>1;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;const s=Object.assign({},t.textures[e].image);this.textures[e].source=new hu(s)}return this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Fi extends om{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}}class c1 extends on{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=qn,this.minFilter=qn,this.wrapR=Lo,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}}class rm extends on{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=qn,this.minFilter=qn,this.wrapR=Lo,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class jo{constructor(t=new $(1/0,1/0,1/0),e=new $(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(mi.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(mi.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const n=mi.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const n=t.geometry;if(n!==void 0){const o=n.getAttribute("position");if(e===!0&&o!==void 0&&t.isInstancedMesh!==!0)for(let r=0,a=o.count;r<a;r++)t.isMesh===!0?t.getVertexPosition(r,mi):mi.fromBufferAttribute(o,r),mi.applyMatrix4(t.matrixWorld),this.expandByPoint(mi);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),oc.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),oc.copy(n.boundingBox)),oc.applyMatrix4(t.matrixWorld),this.union(oc)}const s=t.children;for(let o=0,r=s.length;o<r;o++)this.expandByObject(s[o],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,mi),mi.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(ia),rc.subVectors(this.max,ia),ir.subVectors(t.a,ia),sr.subVectors(t.b,ia),or.subVectors(t.c,ia),Ns.subVectors(sr,ir),Os.subVectors(or,sr),vo.subVectors(ir,or);let e=[0,-Ns.z,Ns.y,0,-Os.z,Os.y,0,-vo.z,vo.y,Ns.z,0,-Ns.x,Os.z,0,-Os.x,vo.z,0,-vo.x,-Ns.y,Ns.x,0,-Os.y,Os.x,0,-vo.y,vo.x,0];return!Vl(e,ir,sr,or,rc)||(e=[1,0,0,0,1,0,0,0,1],!Vl(e,ir,sr,or,rc))?!1:(ac.crossVectors(Ns,Os),e=[ac.x,ac.y,ac.z],Vl(e,ir,sr,or,rc))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,mi).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(mi).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(ls[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),ls[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),ls[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),ls[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),ls[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),ls[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),ls[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),ls[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(ls),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}}const ls=[new $,new $,new $,new $,new $,new $,new $,new $],mi=new $,oc=new jo,ir=new $,sr=new $,or=new $,Ns=new $,Os=new $,vo=new $,ia=new $,rc=new $,ac=new $,bo=new $;function Vl(i,t,e,n,s){for(let o=0,r=i.length-3;o<=r;o+=3){bo.fromArray(i,o);const a=s.x*Math.abs(bo.x)+s.y*Math.abs(bo.y)+s.z*Math.abs(bo.z),c=t.dot(bo),l=e.dot(bo),f=n.dot(bo);if(Math.max(-Math.max(c,l,f),Math.min(c,l,f))>a)return!1}return!0}const am=new jo,sa=new $,Gl=new $;class Qr{constructor(t=new $,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const n=this.center;e!==void 0?n.copy(e):am.setFromPoints(t).getCenter(n);let s=0;for(let o=0,r=t.length;o<r;o++)s=Math.max(s,n.distanceToSquared(t[o]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;sa.subVectors(t,this.center);const e=sa.lengthSq();if(e>this.radius*this.radius){const n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(sa,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Gl.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(sa.copy(t.center).add(Gl)),this.expandByPoint(sa.copy(t.center).sub(Gl))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}}const fs=new $,Wl=new $,cc=new $,Bs=new $,Xl=new $,lc=new $,ql=new $;class l1{constructor(t=new $,e=new $(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,fs)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=fs.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(fs.copy(this.origin).addScaledVector(this.direction,e),fs.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){Wl.copy(t).add(e).multiplyScalar(.5),cc.copy(e).sub(t).normalize(),Bs.copy(this.origin).sub(Wl);const o=t.distanceTo(e)*.5,r=-this.direction.dot(cc),a=Bs.dot(this.direction),c=-Bs.dot(cc),l=Bs.lengthSq(),f=Math.abs(1-r*r);let h,u,d,m;if(f>0)if(h=r*c-a,u=r*a-c,m=o*f,h>=0)if(u>=-m)if(u<=m){const g=1/f;h*=g,u*=g,d=h*(h+r*u+2*a)+u*(r*h+u+2*c)+l}else u=o,h=Math.max(0,-(r*u+a)),d=-h*h+u*(u+2*c)+l;else u=-o,h=Math.max(0,-(r*u+a)),d=-h*h+u*(u+2*c)+l;else u<=-m?(h=Math.max(0,-(-r*o+a)),u=h>0?-o:Math.min(Math.max(-o,-c),o),d=-h*h+u*(u+2*c)+l):u<=m?(h=0,u=Math.min(Math.max(-o,-c),o),d=u*(u+2*c)+l):(h=Math.max(0,-(r*o+a)),u=h>0?o:Math.min(Math.max(-o,-c),o),d=-h*h+u*(u+2*c)+l);else u=r>0?-o:o,h=Math.max(0,-(r*u+a)),d=-h*h+u*(u+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,h),s&&s.copy(Wl).addScaledVector(cc,u),d}intersectSphere(t,e){fs.subVectors(t.center,this.origin);const n=fs.dot(this.direction),s=fs.dot(fs)-n*n,o=t.radius*t.radius;if(s>o)return null;const r=Math.sqrt(o-s),a=n-r,c=n+r;return c<0?null:a<0?this.at(c,e):this.at(a,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){const n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,o,r,a,c;const l=1/this.direction.x,f=1/this.direction.y,h=1/this.direction.z,u=this.origin;return l>=0?(n=(t.min.x-u.x)*l,s=(t.max.x-u.x)*l):(n=(t.max.x-u.x)*l,s=(t.min.x-u.x)*l),f>=0?(o=(t.min.y-u.y)*f,r=(t.max.y-u.y)*f):(o=(t.max.y-u.y)*f,r=(t.min.y-u.y)*f),n>r||o>s||((o>n||isNaN(n))&&(n=o),(r<s||isNaN(s))&&(s=r),h>=0?(a=(t.min.z-u.z)*h,c=(t.max.z-u.z)*h):(a=(t.max.z-u.z)*h,c=(t.min.z-u.z)*h),n>c||a>s)||((a>n||n!==n)&&(n=a),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,fs)!==null}intersectTriangle(t,e,n,s,o){Xl.subVectors(e,t),lc.subVectors(n,t),ql.crossVectors(Xl,lc);let r=this.direction.dot(ql),a;if(r>0){if(s)return null;a=1}else if(r<0)a=-1,r=-r;else return null;Bs.subVectors(this.origin,t);const c=a*this.direction.dot(lc.crossVectors(Bs,lc));if(c<0)return null;const l=a*this.direction.dot(Xl.cross(Bs));if(l<0||c+l>r)return null;const f=-a*Bs.dot(ql);return f<0?null:this.at(f/r,o)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class le{constructor(t,e,n,s,o,r,a,c,l,f,h,u,d,m,g,x){le.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,o,r,a,c,l,f,h,u,d,m,g,x)}set(t,e,n,s,o,r,a,c,l,f,h,u,d,m,g,x){const p=this.elements;return p[0]=t,p[4]=e,p[8]=n,p[12]=s,p[1]=o,p[5]=r,p[9]=a,p[13]=c,p[2]=l,p[6]=f,p[10]=h,p[14]=u,p[3]=d,p[7]=m,p[11]=g,p[15]=x,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new le().fromArray(this.elements)}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){const e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){const e=this.elements,n=t.elements,s=1/rr.setFromMatrixColumn(t,0).length(),o=1/rr.setFromMatrixColumn(t,1).length(),r=1/rr.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*o,e[5]=n[5]*o,e[6]=n[6]*o,e[7]=0,e[8]=n[8]*r,e[9]=n[9]*r,e[10]=n[10]*r,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,n=t.x,s=t.y,o=t.z,r=Math.cos(n),a=Math.sin(n),c=Math.cos(s),l=Math.sin(s),f=Math.cos(o),h=Math.sin(o);if(t.order==="XYZ"){const u=r*f,d=r*h,m=a*f,g=a*h;e[0]=c*f,e[4]=-c*h,e[8]=l,e[1]=d+m*l,e[5]=u-g*l,e[9]=-a*c,e[2]=g-u*l,e[6]=m+d*l,e[10]=r*c}else if(t.order==="YXZ"){const u=c*f,d=c*h,m=l*f,g=l*h;e[0]=u+g*a,e[4]=m*a-d,e[8]=r*l,e[1]=r*h,e[5]=r*f,e[9]=-a,e[2]=d*a-m,e[6]=g+u*a,e[10]=r*c}else if(t.order==="ZXY"){const u=c*f,d=c*h,m=l*f,g=l*h;e[0]=u-g*a,e[4]=-r*h,e[8]=m+d*a,e[1]=d+m*a,e[5]=r*f,e[9]=g-u*a,e[2]=-r*l,e[6]=a,e[10]=r*c}else if(t.order==="ZYX"){const u=r*f,d=r*h,m=a*f,g=a*h;e[0]=c*f,e[4]=m*l-d,e[8]=u*l+g,e[1]=c*h,e[5]=g*l+u,e[9]=d*l-m,e[2]=-l,e[6]=a*c,e[10]=r*c}else if(t.order==="YZX"){const u=r*c,d=r*l,m=a*c,g=a*l;e[0]=c*f,e[4]=g-u*h,e[8]=m*h+d,e[1]=h,e[5]=r*f,e[9]=-a*f,e[2]=-l*f,e[6]=d*h+m,e[10]=u-g*h}else if(t.order==="XZY"){const u=r*c,d=r*l,m=a*c,g=a*l;e[0]=c*f,e[4]=-h,e[8]=l*f,e[1]=u*h+g,e[5]=r*f,e[9]=d*h-m,e[2]=m*h-d,e[6]=a*f,e[10]=g*h+u}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(cm,t,lm)}lookAt(t,e,n){const s=this.elements;return Bn.subVectors(t,e),Bn.lengthSq()===0&&(Bn.z=1),Bn.normalize(),ks.crossVectors(n,Bn),ks.lengthSq()===0&&(Math.abs(n.z)===1?Bn.x+=1e-4:Bn.z+=1e-4,Bn.normalize(),ks.crossVectors(n,Bn)),ks.normalize(),fc.crossVectors(Bn,ks),s[0]=ks.x,s[4]=fc.x,s[8]=Bn.x,s[1]=ks.y,s[5]=fc.y,s[9]=Bn.y,s[2]=ks.z,s[6]=fc.z,s[10]=Bn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,s=e.elements,o=this.elements,r=n[0],a=n[4],c=n[8],l=n[12],f=n[1],h=n[5],u=n[9],d=n[13],m=n[2],g=n[6],x=n[10],p=n[14],_=n[3],v=n[7],b=n[11],y=n[15],M=s[0],T=s[4],A=s[8],S=s[12],E=s[1],w=s[5],P=s[9],U=s[13],B=s[2],H=s[6],L=s[10],N=s[14],I=s[3],O=s[7],W=s[11],Y=s[15];return o[0]=r*M+a*E+c*B+l*I,o[4]=r*T+a*w+c*H+l*O,o[8]=r*A+a*P+c*L+l*W,o[12]=r*S+a*U+c*N+l*Y,o[1]=f*M+h*E+u*B+d*I,o[5]=f*T+h*w+u*H+d*O,o[9]=f*A+h*P+u*L+d*W,o[13]=f*S+h*U+u*N+d*Y,o[2]=m*M+g*E+x*B+p*I,o[6]=m*T+g*w+x*H+p*O,o[10]=m*A+g*P+x*L+p*W,o[14]=m*S+g*U+x*N+p*Y,o[3]=_*M+v*E+b*B+y*I,o[7]=_*T+v*w+b*H+y*O,o[11]=_*A+v*P+b*L+y*W,o[15]=_*S+v*U+b*N+y*Y,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[4],s=t[8],o=t[12],r=t[1],a=t[5],c=t[9],l=t[13],f=t[2],h=t[6],u=t[10],d=t[14],m=t[3],g=t[7],x=t[11],p=t[15];return m*(+o*c*h-s*l*h-o*a*u+n*l*u+s*a*d-n*c*d)+g*(+e*c*d-e*l*u+o*r*u-s*r*d+s*l*f-o*c*f)+x*(+e*l*h-e*a*d-o*r*h+n*r*d+o*a*f-n*l*f)+p*(-s*a*f-e*c*h+e*a*u+s*r*h-n*r*u+n*c*f)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){const s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){const t=this.elements,e=t[0],n=t[1],s=t[2],o=t[3],r=t[4],a=t[5],c=t[6],l=t[7],f=t[8],h=t[9],u=t[10],d=t[11],m=t[12],g=t[13],x=t[14],p=t[15],_=h*x*l-g*u*l+g*c*d-a*x*d-h*c*p+a*u*p,v=m*u*l-f*x*l-m*c*d+r*x*d+f*c*p-r*u*p,b=f*g*l-m*h*l+m*a*d-r*g*d-f*a*p+r*h*p,y=m*h*c-f*g*c-m*a*u+r*g*u+f*a*x-r*h*x,M=e*_+n*v+s*b+o*y;if(M===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const T=1/M;return t[0]=_*T,t[1]=(g*u*o-h*x*o-g*s*d+n*x*d+h*s*p-n*u*p)*T,t[2]=(a*x*o-g*c*o+g*s*l-n*x*l-a*s*p+n*c*p)*T,t[3]=(h*c*o-a*u*o-h*s*l+n*u*l+a*s*d-n*c*d)*T,t[4]=v*T,t[5]=(f*x*o-m*u*o+m*s*d-e*x*d-f*s*p+e*u*p)*T,t[6]=(m*c*o-r*x*o-m*s*l+e*x*l+r*s*p-e*c*p)*T,t[7]=(r*u*o-f*c*o+f*s*l-e*u*l-r*s*d+e*c*d)*T,t[8]=b*T,t[9]=(m*h*o-f*g*o-m*n*d+e*g*d+f*n*p-e*h*p)*T,t[10]=(r*g*o-m*a*o+m*n*l-e*g*l-r*n*p+e*a*p)*T,t[11]=(f*a*o-r*h*o-f*n*l+e*h*l+r*n*d-e*a*d)*T,t[12]=y*T,t[13]=(f*g*s-m*h*s+m*n*u-e*g*u-f*n*x+e*h*x)*T,t[14]=(m*a*s-r*g*s-m*n*c+e*g*c+r*n*x-e*a*x)*T,t[15]=(r*h*s-f*a*s+f*n*c-e*h*c-r*n*u+e*a*u)*T,this}scale(t){const e=this.elements,n=t.x,s=t.y,o=t.z;return e[0]*=n,e[4]*=s,e[8]*=o,e[1]*=n,e[5]*=s,e[9]*=o,e[2]*=n,e[6]*=s,e[10]*=o,e[3]*=n,e[7]*=s,e[11]*=o,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const n=Math.cos(e),s=Math.sin(e),o=1-n,r=t.x,a=t.y,c=t.z,l=o*r,f=o*a;return this.set(l*r+n,l*a-s*c,l*c+s*a,0,l*a+s*c,f*a+n,f*c-s*r,0,l*c-s*a,f*c+s*r,o*c*c+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,o,r){return this.set(1,n,o,0,t,1,r,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){const s=this.elements,o=e._x,r=e._y,a=e._z,c=e._w,l=o+o,f=r+r,h=a+a,u=o*l,d=o*f,m=o*h,g=r*f,x=r*h,p=a*h,_=c*l,v=c*f,b=c*h,y=n.x,M=n.y,T=n.z;return s[0]=(1-(g+p))*y,s[1]=(d+b)*y,s[2]=(m-v)*y,s[3]=0,s[4]=(d-b)*M,s[5]=(1-(u+p))*M,s[6]=(x+_)*M,s[7]=0,s[8]=(m+v)*T,s[9]=(x-_)*T,s[10]=(1-(u+g))*T,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){const s=this.elements;let o=rr.set(s[0],s[1],s[2]).length();const r=rr.set(s[4],s[5],s[6]).length(),a=rr.set(s[8],s[9],s[10]).length();this.determinant()<0&&(o=-o),t.x=s[12],t.y=s[13],t.z=s[14],xi.copy(this);const l=1/o,f=1/r,h=1/a;return xi.elements[0]*=l,xi.elements[1]*=l,xi.elements[2]*=l,xi.elements[4]*=f,xi.elements[5]*=f,xi.elements[6]*=f,xi.elements[8]*=h,xi.elements[9]*=h,xi.elements[10]*=h,e.setFromRotationMatrix(xi),n.x=o,n.y=r,n.z=a,this}makePerspective(t,e,n,s,o,r,a=Ji,c=!1){const l=this.elements,f=2*o/(e-t),h=2*o/(n-s),u=(e+t)/(e-t),d=(n+s)/(n-s);let m,g;if(c)m=o/(r-o),g=r*o/(r-o);else if(a===Ji)m=-(r+o)/(r-o),g=-2*r*o/(r-o);else if(a===Zc)m=-r/(r-o),g=-r*o/(r-o);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return l[0]=f,l[4]=0,l[8]=u,l[12]=0,l[1]=0,l[5]=h,l[9]=d,l[13]=0,l[2]=0,l[6]=0,l[10]=m,l[14]=g,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,n,s,o,r,a=Ji,c=!1){const l=this.elements,f=2/(e-t),h=2/(n-s),u=-(e+t)/(e-t),d=-(n+s)/(n-s);let m,g;if(c)m=1/(r-o),g=r/(r-o);else if(a===Ji)m=-2/(r-o),g=-(r+o)/(r-o);else if(a===Zc)m=-1/(r-o),g=-o/(r-o);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return l[0]=f,l[4]=0,l[8]=0,l[12]=u,l[1]=0,l[5]=h,l[9]=0,l[13]=d,l[2]=0,l[6]=0,l[10]=m,l[14]=g,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){const e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}}const rr=new $,xi=new le,cm=new $(0,0,0),lm=new $(1,1,1),ks=new $,fc=new $,Bn=new $,Qu=new le,td=new Ka;class ss{constructor(t=0,e=0,n=0,s=ss.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){const s=t.elements,o=s[0],r=s[4],a=s[8],c=s[1],l=s[5],f=s[9],h=s[2],u=s[6],d=s[10];switch(e){case"XYZ":this._y=Math.asin(Kt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-f,d),this._z=Math.atan2(-r,o)):(this._x=Math.atan2(u,l),this._z=0);break;case"YXZ":this._x=Math.asin(-Kt(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(a,d),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-h,o),this._z=0);break;case"ZXY":this._x=Math.asin(Kt(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-h,d),this._z=Math.atan2(-r,l)):(this._y=0,this._z=Math.atan2(c,o));break;case"ZYX":this._y=Math.asin(-Kt(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(u,d),this._z=Math.atan2(c,o)):(this._x=0,this._z=Math.atan2(-r,l));break;case"YZX":this._z=Math.asin(Kt(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-f,l),this._y=Math.atan2(-h,o)):(this._x=0,this._y=Math.atan2(a,d));break;case"XZY":this._z=Math.asin(-Kt(r,-1,1)),Math.abs(r)<.9999999?(this._x=Math.atan2(u,l),this._y=Math.atan2(a,o)):(this._x=Math.atan2(-f,d),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return Qu.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Qu,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return td.setFromEuler(this),this.setFromQuaternion(td,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}ss.DEFAULT_ORDER="XYZ";class f1{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let fm=0;const ed=new $,ar=new Ka,hs=new le,hc=new $,oa=new $,hm=new $,um=new Ka,nd=new $(1,0,0),id=new $(0,1,0),sd=new $(0,0,1),od={type:"added"},dm={type:"removed"},cr={type:"childadded",child:null},$l={type:"childremoved",child:null};class Oe extends Jr{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:fm++}),this.uuid=Ts(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=Oe.DEFAULT_UP.clone();const t=new $,e=new ss,n=new Ka,s=new $(1,1,1);function o(){n.setFromEuler(e,!1)}function r(){e.setFromQuaternion(n,void 0,!1)}e._onChange(o),n._onChange(r),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new le},normalMatrix:{value:new Wt}}),this.matrix=new le,this.matrixWorld=new le,this.matrixAutoUpdate=Oe.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=Oe.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new f1,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return ar.setFromAxisAngle(t,e),this.quaternion.multiply(ar),this}rotateOnWorldAxis(t,e){return ar.setFromAxisAngle(t,e),this.quaternion.premultiply(ar),this}rotateX(t){return this.rotateOnAxis(nd,t)}rotateY(t){return this.rotateOnAxis(id,t)}rotateZ(t){return this.rotateOnAxis(sd,t)}translateOnAxis(t,e){return ed.copy(t).applyQuaternion(this.quaternion),this.position.add(ed.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(nd,t)}translateY(t){return this.translateOnAxis(id,t)}translateZ(t){return this.translateOnAxis(sd,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(hs.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?hc.copy(t):hc.set(t,e,n);const s=this.parent;this.updateWorldMatrix(!0,!1),oa.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?hs.lookAt(oa,hc,this.up):hs.lookAt(hc,oa,this.up),this.quaternion.setFromRotationMatrix(hs),s&&(hs.extractRotation(s.matrixWorld),ar.setFromRotationMatrix(hs),this.quaternion.premultiply(ar.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(od),cr.child=t,this.dispatchEvent(cr),cr.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(dm),$l.child=t,this.dispatchEvent($l),$l.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),hs.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),hs.multiply(t.parent.matrixWorld)),t.applyMatrix4(hs),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(od),cr.child=t,this.dispatchEvent(cr),cr.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){const r=this.children[n].getObjectByProperty(t,e);if(r!==void 0)return r}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);const s=this.children;for(let o=0,r=s.length;o<r;o++)s[o].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(oa,t,hm),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(oa,um,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);const e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){const n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){const s=this.children;for(let o=0,r=s.length;o<r;o++)s[o].updateWorldMatrix(!1,!0)}}toJSON(t){const e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(a=>({...a})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function o(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(t)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=o(t.geometries,this.geometry);const a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){const c=a.shapes;if(Array.isArray(c))for(let l=0,f=c.length;l<f;l++){const h=c[l];o(t.shapes,h)}else o(t.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(o(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const a=[];for(let c=0,l=this.material.length;c<l;c++)a.push(o(t.materials,this.material[c]));s.material=a}else s.material=o(t.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){const c=this.animations[a];s.animations.push(o(t.animations,c))}}if(e){const a=r(t.geometries),c=r(t.materials),l=r(t.textures),f=r(t.images),h=r(t.shapes),u=r(t.skeletons),d=r(t.animations),m=r(t.nodes);a.length>0&&(n.geometries=a),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),f.length>0&&(n.images=f),h.length>0&&(n.shapes=h),u.length>0&&(n.skeletons=u),d.length>0&&(n.animations=d),m.length>0&&(n.nodes=m)}return n.object=s,n;function r(a){const c=[];for(const l in a){const f=a[l];delete f.metadata,c.push(f)}return c}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){const s=t.children[n];this.add(s.clone())}return this}}Oe.DEFAULT_UP=new $(0,1,0);Oe.DEFAULT_MATRIX_AUTO_UPDATE=!0;Oe.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const gi=new $,us=new $,Yl=new $,ds=new $,lr=new $,fr=new $,rd=new $,jl=new $,Kl=new $,Zl=new $,Jl=new Te,Ql=new Te,tf=new Te;class ai{constructor(t=new $,e=new $,n=new $){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),gi.subVectors(t,e),s.cross(gi);const o=s.lengthSq();return o>0?s.multiplyScalar(1/Math.sqrt(o)):s.set(0,0,0)}static getBarycoord(t,e,n,s,o){gi.subVectors(s,e),us.subVectors(n,e),Yl.subVectors(t,e);const r=gi.dot(gi),a=gi.dot(us),c=gi.dot(Yl),l=us.dot(us),f=us.dot(Yl),h=r*l-a*a;if(h===0)return o.set(0,0,0),null;const u=1/h,d=(l*c-a*f)*u,m=(r*f-a*c)*u;return o.set(1-d-m,m,d)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,ds)===null?!1:ds.x>=0&&ds.y>=0&&ds.x+ds.y<=1}static getInterpolation(t,e,n,s,o,r,a,c){return this.getBarycoord(t,e,n,s,ds)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(o,ds.x),c.addScaledVector(r,ds.y),c.addScaledVector(a,ds.z),c)}static getInterpolatedAttribute(t,e,n,s,o,r){return Jl.setScalar(0),Ql.setScalar(0),tf.setScalar(0),Jl.fromBufferAttribute(t,e),Ql.fromBufferAttribute(t,n),tf.fromBufferAttribute(t,s),r.setScalar(0),r.addScaledVector(Jl,o.x),r.addScaledVector(Ql,o.y),r.addScaledVector(tf,o.z),r}static isFrontFacing(t,e,n,s){return gi.subVectors(n,e),us.subVectors(t,e),gi.cross(us).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return gi.subVectors(this.c,this.b),us.subVectors(this.a,this.b),gi.cross(us).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return ai.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return ai.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,o){return ai.getInterpolation(t,this.a,this.b,this.c,e,n,s,o)}containsPoint(t){return ai.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return ai.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const n=this.a,s=this.b,o=this.c;let r,a;lr.subVectors(s,n),fr.subVectors(o,n),jl.subVectors(t,n);const c=lr.dot(jl),l=fr.dot(jl);if(c<=0&&l<=0)return e.copy(n);Kl.subVectors(t,s);const f=lr.dot(Kl),h=fr.dot(Kl);if(f>=0&&h<=f)return e.copy(s);const u=c*h-f*l;if(u<=0&&c>=0&&f<=0)return r=c/(c-f),e.copy(n).addScaledVector(lr,r);Zl.subVectors(t,o);const d=lr.dot(Zl),m=fr.dot(Zl);if(m>=0&&d<=m)return e.copy(o);const g=d*l-c*m;if(g<=0&&l>=0&&m<=0)return a=l/(l-m),e.copy(n).addScaledVector(fr,a);const x=f*m-d*h;if(x<=0&&h-f>=0&&d-m>=0)return rd.subVectors(o,s),a=(h-f)/(h-f+(d-m)),e.copy(s).addScaledVector(rd,a);const p=1/(x+g+u);return r=g*p,a=u*p,e.copy(n).addScaledVector(lr,r).addScaledVector(fr,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}const h1={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Hs={h:0,s:0,l:0},uc={h:0,s:0,l:0};function ef(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}class Pt{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){const s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=wn){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,ne.colorSpaceToWorking(this,e),this}setRGB(t,e,n,s=ne.workingColorSpace){return this.r=t,this.g=e,this.b=n,ne.colorSpaceToWorking(this,s),this}setHSL(t,e,n,s=ne.workingColorSpace){if(t=fu(t,1),e=Kt(e,0,1),n=Kt(n,0,1),e===0)this.r=this.g=this.b=n;else{const o=n<=.5?n*(1+e):n+e-n*e,r=2*n-o;this.r=ef(r,o,t+1/3),this.g=ef(r,o,t),this.b=ef(r,o,t-1/3)}return ne.colorSpaceToWorking(this,s),this}setStyle(t,e=wn){function n(o){o!==void 0&&parseFloat(o)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let o;const r=s[1],a=s[2];switch(r){case"rgb":case"rgba":if(o=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(o[4]),this.setRGB(Math.min(255,parseInt(o[1],10))/255,Math.min(255,parseInt(o[2],10))/255,Math.min(255,parseInt(o[3],10))/255,e);if(o=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(o[4]),this.setRGB(Math.min(100,parseInt(o[1],10))/100,Math.min(100,parseInt(o[2],10))/100,Math.min(100,parseInt(o[3],10))/100,e);break;case"hsl":case"hsla":if(o=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(o[4]),this.setHSL(parseFloat(o[1])/360,parseFloat(o[2])/100,parseFloat(o[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){const o=s[1],r=o.length;if(r===3)return this.setRGB(parseInt(o.charAt(0),16)/15,parseInt(o.charAt(1),16)/15,parseInt(o.charAt(2),16)/15,e);if(r===6)return this.setHex(parseInt(o,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=wn){const n=h1[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=As(t.r),this.g=As(t.g),this.b=As(t.b),this}copyLinearToSRGB(t){return this.r=Ur(t.r),this.g=Ur(t.g),this.b=Ur(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=wn){return ne.workingToColorSpace(Qe.copy(this),t),Math.round(Kt(Qe.r*255,0,255))*65536+Math.round(Kt(Qe.g*255,0,255))*256+Math.round(Kt(Qe.b*255,0,255))}getHexString(t=wn){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=ne.workingColorSpace){ne.workingToColorSpace(Qe.copy(this),e);const n=Qe.r,s=Qe.g,o=Qe.b,r=Math.max(n,s,o),a=Math.min(n,s,o);let c,l;const f=(a+r)/2;if(a===r)c=0,l=0;else{const h=r-a;switch(l=f<=.5?h/(r+a):h/(2-r-a),r){case n:c=(s-o)/h+(s<o?6:0);break;case s:c=(o-n)/h+2;break;case o:c=(n-s)/h+4;break}c/=6}return t.h=c,t.s=l,t.l=f,t}getRGB(t,e=ne.workingColorSpace){return ne.workingToColorSpace(Qe.copy(this),e),t.r=Qe.r,t.g=Qe.g,t.b=Qe.b,t}getStyle(t=wn){ne.workingToColorSpace(Qe.copy(this),t);const e=Qe.r,n=Qe.g,s=Qe.b;return t!==wn?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(Hs),this.setHSL(Hs.h+t,Hs.s+e,Hs.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(Hs),t.getHSL(uc);const n=Ea(Hs.h,uc.h,e),s=Ea(Hs.s,uc.s,e),o=Ea(Hs.l,uc.l,e);return this.setHSL(n,s,o),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,n=this.g,s=this.b,o=t.elements;return this.r=o[0]*e+o[3]*n+o[6]*s,this.g=o[1]*e+o[4]*n+o[7]*s,this.b=o[2]*e+o[5]*n+o[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Qe=new Pt;Pt.NAMES=h1;let pm=0;class Ko extends Jr{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:pm++}),this.uuid=Ts(),this.name="",this.type="Material",this.blending=Lr,this.side=co,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Vf,this.blendDst=Gf,this.blendEquation=wo,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Pt(0,0,0),this.blendAlpha=0,this.depthFunc=Gr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=qu,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=er,this.stencilZFail=er,this.stencilZPass=er,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}const s=this[e];if(s===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Lr&&(n.blending=this.blending),this.side!==co&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Vf&&(n.blendSrc=this.blendSrc),this.blendDst!==Gf&&(n.blendDst=this.blendDst),this.blendEquation!==wo&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Gr&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==qu&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==er&&(n.stencilFail=this.stencilFail),this.stencilZFail!==er&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==er&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(o){const r=[];for(const a in o){const c=o[a];delete c.metadata,r.push(c)}return r}if(e){const o=s(t.textures),r=s(t.images);o.length>0&&(n.textures=o),r.length>0&&(n.images=r)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let n=null;if(e!==null){const s=e.length;n=new Array(s);for(let o=0;o!==s;++o)n[o]=e[o].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}}class zr extends Ko{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Pt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ss,this.combine=nu,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const Le=new $,dc=new qt;let mm=0;class $n{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:mm++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=wh,this.updateRanges=[],this.gpuType=Zi,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,o=this.itemSize;s<o;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)dc.fromBufferAttribute(this,e),dc.applyMatrix3(t),this.setXY(e,dc.x,dc.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)Le.fromBufferAttribute(this,e),Le.applyMatrix3(t),this.setXYZ(e,Le.x,Le.y,Le.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)Le.fromBufferAttribute(this,e),Le.applyMatrix4(t),this.setXYZ(e,Le.x,Le.y,Le.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Le.fromBufferAttribute(this,e),Le.applyNormalMatrix(t),this.setXYZ(e,Le.x,Le.y,Le.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Le.fromBufferAttribute(this,e),Le.transformDirection(t),this.setXYZ(e,Le.x,Le.y,Le.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=Ei(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=oe(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=Ei(e,this.array)),e}setX(t,e){return this.normalized&&(e=oe(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=Ei(e,this.array)),e}setY(t,e){return this.normalized&&(e=oe(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=Ei(e,this.array)),e}setZ(t,e){return this.normalized&&(e=oe(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=Ei(e,this.array)),e}setW(t,e){return this.normalized&&(e=oe(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=oe(e,this.array),n=oe(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=oe(e,this.array),n=oe(n,this.array),s=oe(s,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,o){return t*=this.itemSize,this.normalized&&(e=oe(e,this.array),n=oe(n,this.array),s=oe(s,this.array),o=oe(o,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=o,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==wh&&(t.usage=this.usage),t}}class u1 extends $n{constructor(t,e,n){super(new Uint16Array(t),e,n)}}class d1 extends $n{constructor(t,e,n){super(new Uint32Array(t),e,n)}}class fi extends $n{constructor(t,e,n){super(new Float32Array(t),e,n)}}let xm=0;const Jn=new le,nf=new Oe,hr=new $,kn=new jo,ra=new jo,He=new $;class pi extends Jr{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:xm++}),this.uuid=Ts(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(a1(t)?d1:u1)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const o=new Wt().getNormalMatrix(t);n.applyNormalMatrix(o),n.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return Jn.makeRotationFromQuaternion(t),this.applyMatrix4(Jn),this}rotateX(t){return Jn.makeRotationX(t),this.applyMatrix4(Jn),this}rotateY(t){return Jn.makeRotationY(t),this.applyMatrix4(Jn),this}rotateZ(t){return Jn.makeRotationZ(t),this.applyMatrix4(Jn),this}translate(t,e,n){return Jn.makeTranslation(t,e,n),this.applyMatrix4(Jn),this}scale(t,e,n){return Jn.makeScale(t,e,n),this.applyMatrix4(Jn),this}lookAt(t){return nf.lookAt(t),nf.updateMatrix(),this.applyMatrix4(nf.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(hr).negate(),this.translate(hr.x,hr.y,hr.z),this}setFromPoints(t){const e=this.getAttribute("position");if(e===void 0){const n=[];for(let s=0,o=t.length;s<o;s++){const r=t[s];n.push(r.x,r.y,r.z||0)}this.setAttribute("position",new fi(n,3))}else{const n=Math.min(t.length,e.count);for(let s=0;s<n;s++){const o=t[s];e.setXYZ(s,o.x,o.y,o.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new jo);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new $(-1/0,-1/0,-1/0),new $(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){const o=e[n];kn.setFromBufferAttribute(o),this.morphTargetsRelative?(He.addVectors(this.boundingBox.min,kn.min),this.boundingBox.expandByPoint(He),He.addVectors(this.boundingBox.max,kn.max),this.boundingBox.expandByPoint(He)):(this.boundingBox.expandByPoint(kn.min),this.boundingBox.expandByPoint(kn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Qr);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new $,1/0);return}if(t){const n=this.boundingSphere.center;if(kn.setFromBufferAttribute(t),e)for(let o=0,r=e.length;o<r;o++){const a=e[o];ra.setFromBufferAttribute(a),this.morphTargetsRelative?(He.addVectors(kn.min,ra.min),kn.expandByPoint(He),He.addVectors(kn.max,ra.max),kn.expandByPoint(He)):(kn.expandByPoint(ra.min),kn.expandByPoint(ra.max))}kn.getCenter(n);let s=0;for(let o=0,r=t.count;o<r;o++)He.fromBufferAttribute(t,o),s=Math.max(s,n.distanceToSquared(He));if(e)for(let o=0,r=e.length;o<r;o++){const a=e[o],c=this.morphTargetsRelative;for(let l=0,f=a.count;l<f;l++)He.fromBufferAttribute(a,l),c&&(hr.fromBufferAttribute(t,l),He.add(hr)),s=Math.max(s,n.distanceToSquared(He))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=e.position,s=e.normal,o=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new $n(new Float32Array(4*n.count),4));const r=this.getAttribute("tangent"),a=[],c=[];for(let A=0;A<n.count;A++)a[A]=new $,c[A]=new $;const l=new $,f=new $,h=new $,u=new qt,d=new qt,m=new qt,g=new $,x=new $;function p(A,S,E){l.fromBufferAttribute(n,A),f.fromBufferAttribute(n,S),h.fromBufferAttribute(n,E),u.fromBufferAttribute(o,A),d.fromBufferAttribute(o,S),m.fromBufferAttribute(o,E),f.sub(l),h.sub(l),d.sub(u),m.sub(u);const w=1/(d.x*m.y-m.x*d.y);isFinite(w)&&(g.copy(f).multiplyScalar(m.y).addScaledVector(h,-d.y).multiplyScalar(w),x.copy(h).multiplyScalar(d.x).addScaledVector(f,-m.x).multiplyScalar(w),a[A].add(g),a[S].add(g),a[E].add(g),c[A].add(x),c[S].add(x),c[E].add(x))}let _=this.groups;_.length===0&&(_=[{start:0,count:t.count}]);for(let A=0,S=_.length;A<S;++A){const E=_[A],w=E.start,P=E.count;for(let U=w,B=w+P;U<B;U+=3)p(t.getX(U+0),t.getX(U+1),t.getX(U+2))}const v=new $,b=new $,y=new $,M=new $;function T(A){y.fromBufferAttribute(s,A),M.copy(y);const S=a[A];v.copy(S),v.sub(y.multiplyScalar(y.dot(S))).normalize(),b.crossVectors(M,S);const w=b.dot(c[A])<0?-1:1;r.setXYZW(A,v.x,v.y,v.z,w)}for(let A=0,S=_.length;A<S;++A){const E=_[A],w=E.start,P=E.count;for(let U=w,B=w+P;U<B;U+=3)T(t.getX(U+0)),T(t.getX(U+1)),T(t.getX(U+2))}}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new $n(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let u=0,d=n.count;u<d;u++)n.setXYZ(u,0,0,0);const s=new $,o=new $,r=new $,a=new $,c=new $,l=new $,f=new $,h=new $;if(t)for(let u=0,d=t.count;u<d;u+=3){const m=t.getX(u+0),g=t.getX(u+1),x=t.getX(u+2);s.fromBufferAttribute(e,m),o.fromBufferAttribute(e,g),r.fromBufferAttribute(e,x),f.subVectors(r,o),h.subVectors(s,o),f.cross(h),a.fromBufferAttribute(n,m),c.fromBufferAttribute(n,g),l.fromBufferAttribute(n,x),a.add(f),c.add(f),l.add(f),n.setXYZ(m,a.x,a.y,a.z),n.setXYZ(g,c.x,c.y,c.z),n.setXYZ(x,l.x,l.y,l.z)}else for(let u=0,d=e.count;u<d;u+=3)s.fromBufferAttribute(e,u+0),o.fromBufferAttribute(e,u+1),r.fromBufferAttribute(e,u+2),f.subVectors(r,o),h.subVectors(s,o),f.cross(h),n.setXYZ(u+0,f.x,f.y,f.z),n.setXYZ(u+1,f.x,f.y,f.z),n.setXYZ(u+2,f.x,f.y,f.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)He.fromBufferAttribute(t,e),He.normalize(),t.setXYZ(e,He.x,He.y,He.z)}toNonIndexed(){function t(a,c){const l=a.array,f=a.itemSize,h=a.normalized,u=new l.constructor(c.length*f);let d=0,m=0;for(let g=0,x=c.length;g<x;g++){a.isInterleavedBufferAttribute?d=c[g]*a.data.stride+a.offset:d=c[g]*f;for(let p=0;p<f;p++)u[m++]=l[d++]}return new $n(u,f,h)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new pi,n=this.index.array,s=this.attributes;for(const a in s){const c=s[a],l=t(c,n);e.setAttribute(a,l)}const o=this.morphAttributes;for(const a in o){const c=[],l=o[a];for(let f=0,h=l.length;f<h;f++){const u=l[f],d=t(u,n);c.push(d)}e.morphAttributes[a]=c}e.morphTargetsRelative=this.morphTargetsRelative;const r=this.groups;for(let a=0,c=r.length;a<c;a++){const l=r[a];e.addGroup(l.start,l.count,l.materialIndex)}return e}toJSON(){const t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){const c=this.parameters;for(const l in c)c[l]!==void 0&&(t[l]=c[l]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const n=this.attributes;for(const c in n){const l=n[c];t.data.attributes[c]=l.toJSON(t.data)}const s={};let o=!1;for(const c in this.morphAttributes){const l=this.morphAttributes[c],f=[];for(let h=0,u=l.length;h<u;h++){const d=l[h];f.push(d.toJSON(t.data))}f.length>0&&(s[c]=f,o=!0)}o&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);const r=this.groups;r.length>0&&(t.data.groups=JSON.parse(JSON.stringify(r)));const a=this.boundingSphere;return a!==null&&(t.data.boundingSphere=a.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const n=t.index;n!==null&&this.setIndex(n.clone());const s=t.attributes;for(const l in s){const f=s[l];this.setAttribute(l,f.clone(e))}const o=t.morphAttributes;for(const l in o){const f=[],h=o[l];for(let u=0,d=h.length;u<d;u++)f.push(h[u].clone(e));this.morphAttributes[l]=f}this.morphTargetsRelative=t.morphTargetsRelative;const r=t.groups;for(let l=0,f=r.length;l<f;l++){const h=r[l];this.addGroup(h.start,h.count,h.materialIndex)}const a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());const c=t.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const ad=new le,Mo=new l1,pc=new Qr,cd=new $,mc=new $,xc=new $,gc=new $,sf=new $,_c=new $,ld=new $,vc=new $;class Ke extends Oe{constructor(t=new pi,e=new zr){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let o=0,r=s.length;o<r;o++){const a=s[o].name||String(o);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=o}}}}getVertexPosition(t,e){const n=this.geometry,s=n.attributes.position,o=n.morphAttributes.position,r=n.morphTargetsRelative;e.fromBufferAttribute(s,t);const a=this.morphTargetInfluences;if(o&&a){_c.set(0,0,0);for(let c=0,l=o.length;c<l;c++){const f=a[c],h=o[c];f!==0&&(sf.fromBufferAttribute(h,t),r?_c.addScaledVector(sf,f):_c.addScaledVector(sf.sub(e),f))}e.add(_c)}return e}raycast(t,e){const n=this.geometry,s=this.material,o=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),pc.copy(n.boundingSphere),pc.applyMatrix4(o),Mo.copy(t.ray).recast(t.near),!(pc.containsPoint(Mo.origin)===!1&&(Mo.intersectSphere(pc,cd)===null||Mo.origin.distanceToSquared(cd)>(t.far-t.near)**2))&&(ad.copy(o).invert(),Mo.copy(t.ray).applyMatrix4(ad),!(n.boundingBox!==null&&Mo.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,Mo)))}_computeIntersections(t,e,n){let s;const o=this.geometry,r=this.material,a=o.index,c=o.attributes.position,l=o.attributes.uv,f=o.attributes.uv1,h=o.attributes.normal,u=o.groups,d=o.drawRange;if(a!==null)if(Array.isArray(r))for(let m=0,g=u.length;m<g;m++){const x=u[m],p=r[x.materialIndex],_=Math.max(x.start,d.start),v=Math.min(a.count,Math.min(x.start+x.count,d.start+d.count));for(let b=_,y=v;b<y;b+=3){const M=a.getX(b),T=a.getX(b+1),A=a.getX(b+2);s=bc(this,p,t,n,l,f,h,M,T,A),s&&(s.faceIndex=Math.floor(b/3),s.face.materialIndex=x.materialIndex,e.push(s))}}else{const m=Math.max(0,d.start),g=Math.min(a.count,d.start+d.count);for(let x=m,p=g;x<p;x+=3){const _=a.getX(x),v=a.getX(x+1),b=a.getX(x+2);s=bc(this,r,t,n,l,f,h,_,v,b),s&&(s.faceIndex=Math.floor(x/3),e.push(s))}}else if(c!==void 0)if(Array.isArray(r))for(let m=0,g=u.length;m<g;m++){const x=u[m],p=r[x.materialIndex],_=Math.max(x.start,d.start),v=Math.min(c.count,Math.min(x.start+x.count,d.start+d.count));for(let b=_,y=v;b<y;b+=3){const M=b,T=b+1,A=b+2;s=bc(this,p,t,n,l,f,h,M,T,A),s&&(s.faceIndex=Math.floor(b/3),s.face.materialIndex=x.materialIndex,e.push(s))}}else{const m=Math.max(0,d.start),g=Math.min(c.count,d.start+d.count);for(let x=m,p=g;x<p;x+=3){const _=x,v=x+1,b=x+2;s=bc(this,r,t,n,l,f,h,_,v,b),s&&(s.faceIndex=Math.floor(x/3),e.push(s))}}}}function gm(i,t,e,n,s,o,r,a){let c;if(t.side===Mn?c=n.intersectTriangle(r,o,s,!0,a):c=n.intersectTriangle(s,o,r,t.side===co,a),c===null)return null;vc.copy(a),vc.applyMatrix4(i.matrixWorld);const l=e.ray.origin.distanceTo(vc);return l<e.near||l>e.far?null:{distance:l,point:vc.clone(),object:i}}function bc(i,t,e,n,s,o,r,a,c,l){i.getVertexPosition(a,mc),i.getVertexPosition(c,xc),i.getVertexPosition(l,gc);const f=gm(i,t,e,n,mc,xc,gc,ld);if(f){const h=new $;ai.getBarycoord(ld,mc,xc,gc,h),s&&(f.uv=ai.getInterpolatedAttribute(s,a,c,l,h,new qt)),o&&(f.uv1=ai.getInterpolatedAttribute(o,a,c,l,h,new qt)),r&&(f.normal=ai.getInterpolatedAttribute(r,a,c,l,h,new $),f.normal.dot(n.direction)>0&&f.normal.multiplyScalar(-1));const u={a,b:c,c:l,normal:new $,materialIndex:0};ai.getNormal(mc,xc,gc,u.normal),f.face=u,f.barycoord=h}return f}class xo extends pi{constructor(t=1,e=1,n=1,s=1,o=1,r=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:o,depthSegments:r};const a=this;s=Math.floor(s),o=Math.floor(o),r=Math.floor(r);const c=[],l=[],f=[],h=[];let u=0,d=0;m("z","y","x",-1,-1,n,e,t,r,o,0),m("z","y","x",1,-1,n,e,-t,r,o,1),m("x","z","y",1,1,t,n,e,s,r,2),m("x","z","y",1,-1,t,n,-e,s,r,3),m("x","y","z",1,-1,t,e,n,s,o,4),m("x","y","z",-1,-1,t,e,-n,s,o,5),this.setIndex(c),this.setAttribute("position",new fi(l,3)),this.setAttribute("normal",new fi(f,3)),this.setAttribute("uv",new fi(h,2));function m(g,x,p,_,v,b,y,M,T,A,S){const E=b/T,w=y/A,P=b/2,U=y/2,B=M/2,H=T+1,L=A+1;let N=0,I=0;const O=new $;for(let W=0;W<L;W++){const Y=W*w-U;for(let et=0;et<H;et++){const z=et*E-P;O[g]=z*_,O[x]=Y*v,O[p]=B,l.push(O.x,O.y,O.z),O[g]=0,O[x]=0,O[p]=M>0?1:-1,f.push(O.x,O.y,O.z),h.push(et/T),h.push(1-W/A),N+=1}}for(let W=0;W<A;W++)for(let Y=0;Y<T;Y++){const et=u+Y+H*W,z=u+Y+H*(W+1),q=u+(Y+1)+H*(W+1),rt=u+(Y+1)+H*W;c.push(et,z,rt),c.push(z,q,rt),I+=6}a.addGroup(d,I,S),d+=I,u+=N}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new xo(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}function $r(i){const t={};for(const e in i){t[e]={};for(const n in i[e]){const s=i[e][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone():Array.isArray(s)?t[e][n]=s.slice():t[e][n]=s}}return t}function mn(i){const t={};for(let e=0;e<i.length;e++){const n=$r(i[e]);for(const s in n)t[s]=n[s]}return t}function _m(i){const t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function p1(i){const t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:ne.workingColorSpace}const vm={clone:$r,merge:mn};var bm=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Mm=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class an extends Ko{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=bm,this.fragmentShader=Mm,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=$r(t.uniforms),this.uniformsGroups=_m(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const s in this.uniforms){const r=this.uniforms[s].value;r&&r.isTexture?e.uniforms[s]={type:"t",value:r.toJSON(t).uuid}:r&&r.isColor?e.uniforms[s]={type:"c",value:r.getHex()}:r&&r.isVector2?e.uniforms[s]={type:"v2",value:r.toArray()}:r&&r.isVector3?e.uniforms[s]={type:"v3",value:r.toArray()}:r&&r.isVector4?e.uniforms[s]={type:"v4",value:r.toArray()}:r&&r.isMatrix3?e.uniforms[s]={type:"m3",value:r.toArray()}:r&&r.isMatrix4?e.uniforms[s]={type:"m4",value:r.toArray()}:e.uniforms[s]={value:r}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const n={};for(const s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}}class uu extends Oe{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new le,this.projectionMatrix=new le,this.projectionMatrixInverse=new le,this.coordinateSystem=Ji,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const Vs=new $,fd=new qt,hd=new qt;class Dn extends uu{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=Fa*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(Sa*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Fa*2*Math.atan(Math.tan(Sa*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){Vs.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Vs.x,Vs.y).multiplyScalar(-t/Vs.z),Vs.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Vs.x,Vs.y).multiplyScalar(-t/Vs.z)}getViewSize(t,e){return this.getViewBounds(t,fd,hd),e.subVectors(hd,fd)}setViewOffset(t,e,n,s,o,r){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=o,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(Sa*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,o=-.5*s;const r=this.view;if(this.view!==null&&this.view.enabled){const c=r.fullWidth,l=r.fullHeight;o+=r.offsetX*s/c,e-=r.offsetY*n/l,s*=r.width/c,n*=r.height/l}const a=this.filmOffset;a!==0&&(o+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(o,o+s,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}const ur=-90,dr=1;class ym extends Oe{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new Dn(ur,dr,t,e);s.layers=this.layers,this.add(s);const o=new Dn(ur,dr,t,e);o.layers=this.layers,this.add(o);const r=new Dn(ur,dr,t,e);r.layers=this.layers,this.add(r);const a=new Dn(ur,dr,t,e);a.layers=this.layers,this.add(a);const c=new Dn(ur,dr,t,e);c.layers=this.layers,this.add(c);const l=new Dn(ur,dr,t,e);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[n,s,o,r,a,c]=e;for(const l of e)this.remove(l);if(t===Ji)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),o.up.set(0,0,-1),o.lookAt(0,1,0),r.up.set(0,0,1),r.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(t===Zc)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),o.up.set(0,0,1),o.lookAt(0,1,0),r.up.set(0,0,-1),r.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const l of e)this.add(l),l.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[o,r,a,c,l,f]=this.children,h=t.getRenderTarget(),u=t.getActiveCubeFace(),d=t.getActiveMipmapLevel(),m=t.xr.enabled;t.xr.enabled=!1;const g=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,s),t.render(e,o),t.setRenderTarget(n,1,s),t.render(e,r),t.setRenderTarget(n,2,s),t.render(e,a),t.setRenderTarget(n,3,s),t.render(e,c),t.setRenderTarget(n,4,s),t.render(e,l),n.texture.generateMipmaps=g,t.setRenderTarget(n,5,s),t.render(e,f),t.setRenderTarget(h,u,d),t.xr.enabled=m,n.texture.needsPMREMUpdate=!0}}class m1 extends on{constructor(t=[],e=Wr,n,s,o,r,a,c,l,f){super(t,e,n,s,o,r,a,c,l,f),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class Sm extends Fi{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new m1(s),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new xo(5,5,5),o=new an({name:"CubemapFromEquirect",uniforms:$r(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Mn,blending:io});o.uniforms.tEquirect.value=e;const r=new Ke(s,o),a=e.minFilter;return e.minFilter===Uo&&(e.minFilter=ci),new ym(1,10,this).update(t,r),e.minFilter=a,r.geometry.dispose(),r.material.dispose(),this}clear(t,e=!0,n=!0,s=!0){const o=t.getRenderTarget();for(let r=0;r<6;r++)t.setRenderTarget(this,r),t.clear(e,n,s);t.setRenderTarget(o)}}class zo extends Oe{constructor(){super(),this.isGroup=!0,this.type="Group"}}const Em={type:"move"};class of{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new zo,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new zo,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new $,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new $),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new zo,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new $,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new $),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,o=null,r=null;const a=this._targetRay,c=this._grip,l=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(l&&t.hand){r=!0;for(const g of t.hand.values()){const x=e.getJointPose(g,n),p=this._getHandJoint(l,g);x!==null&&(p.matrix.fromArray(x.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=x.radius),p.visible=x!==null}const f=l.joints["index-finger-tip"],h=l.joints["thumb-tip"],u=f.position.distanceTo(h.position),d=.02,m=.005;l.inputState.pinching&&u>d+m?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!l.inputState.pinching&&u<=d-m&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else c!==null&&t.gripSpace&&(o=e.getPose(t.gripSpace,n),o!==null&&(c.matrix.fromArray(o.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,o.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(o.linearVelocity)):c.hasLinearVelocity=!1,o.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(o.angularVelocity)):c.hasAngularVelocity=!1));a!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&o!==null&&(s=o),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(Em)))}return a!==null&&(a.visible=s!==null),c!==null&&(c.visible=o!==null),l!==null&&(l.visible=r!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const n=new zo;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}}class du{constructor(t,e=1,n=1e3){this.isFog=!0,this.name="",this.color=new Pt(t),this.near=e,this.far=n}clone(){return new du(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}}class Qc extends Oe{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new ss,this.environmentIntensity=1,this.environmentRotation=new ss,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}}class Tm{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=wh,this.updateRanges=[],this.version=0,this.uuid=Ts()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,n){t*=this.stride,n*=e.stride;for(let s=0,o=this.stride;s<o;s++)this.array[t+s]=e.array[n+s];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Ts()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);const e=new this.array.constructor(t.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(e,this.stride);return n.setUsage(this.usage),n}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){return t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Ts()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}}const fn=new $;class tl{constructor(t,e,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=n,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,n=this.data.count;e<n;e++)fn.fromBufferAttribute(this,e),fn.applyMatrix4(t),this.setXYZ(e,fn.x,fn.y,fn.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)fn.fromBufferAttribute(this,e),fn.applyNormalMatrix(t),this.setXYZ(e,fn.x,fn.y,fn.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)fn.fromBufferAttribute(this,e),fn.transformDirection(t),this.setXYZ(e,fn.x,fn.y,fn.z);return this}getComponent(t,e){let n=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(n=Ei(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=oe(n,this.array)),this.data.array[t*this.data.stride+this.offset+e]=n,this}setX(t,e){return this.normalized&&(e=oe(e,this.array)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=oe(e,this.array)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=oe(e,this.array)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=oe(e,this.array)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=Ei(e,this.array)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=Ei(e,this.array)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=Ei(e,this.array)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=Ei(e,this.array)),e}setXY(t,e,n){return t=t*this.data.stride+this.offset,this.normalized&&(e=oe(e,this.array),n=oe(n,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this}setXYZ(t,e,n,s){return t=t*this.data.stride+this.offset,this.normalized&&(e=oe(e,this.array),n=oe(n,this.array),s=oe(s,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=s,this}setXYZW(t,e,n,s,o){return t=t*this.data.stride+this.offset,this.normalized&&(e=oe(e,this.array),n=oe(n,this.array),s=oe(s,this.array),o=oe(o,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=s,this.data.array[t+3]=o,this}clone(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let n=0;n<this.count;n++){const s=n*this.data.stride+this.offset;for(let o=0;o<this.itemSize;o++)e.push(this.data.array[s+o])}return new $n(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new tl(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let n=0;n<this.count;n++){const s=n*this.data.stride+this.offset;for(let o=0;o<this.itemSize;o++)e.push(this.data.array[s+o])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}}class x1 extends Ko{constructor(t){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new Pt(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}let pr;const aa=new $,mr=new $,xr=new $,gr=new qt,ca=new qt,g1=new le,Mc=new $,la=new $,yc=new $,ud=new qt,rf=new qt,dd=new qt;class Am extends Oe{constructor(t=new x1){if(super(),this.isSprite=!0,this.type="Sprite",pr===void 0){pr=new pi;const e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new Tm(e,5);pr.setIndex([0,1,2,0,2,3]),pr.setAttribute("position",new tl(n,3,0,!1)),pr.setAttribute("uv",new tl(n,2,3,!1))}this.geometry=pr,this.material=t,this.center=new qt(.5,.5),this.count=1}raycast(t,e){t.camera===null&&console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),mr.setFromMatrixScale(this.matrixWorld),g1.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),xr.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&mr.multiplyScalar(-xr.z);const n=this.material.rotation;let s,o;n!==0&&(o=Math.cos(n),s=Math.sin(n));const r=this.center;Sc(Mc.set(-.5,-.5,0),xr,r,mr,s,o),Sc(la.set(.5,-.5,0),xr,r,mr,s,o),Sc(yc.set(.5,.5,0),xr,r,mr,s,o),ud.set(0,0),rf.set(1,0),dd.set(1,1);let a=t.ray.intersectTriangle(Mc,la,yc,!1,aa);if(a===null&&(Sc(la.set(-.5,.5,0),xr,r,mr,s,o),rf.set(0,1),a=t.ray.intersectTriangle(Mc,yc,la,!1,aa),a===null))return;const c=t.ray.origin.distanceTo(aa);c<t.near||c>t.far||e.push({distance:c,point:aa.clone(),uv:ai.getInterpolation(aa,Mc,la,yc,ud,rf,dd,new qt),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this}}function Sc(i,t,e,n,s,o){gr.subVectors(i,e).addScalar(.5).multiply(n),s!==void 0?(ca.x=o*gr.x-s*gr.y,ca.y=s*gr.x+o*gr.y):ca.copy(gr),i.copy(t),i.x+=ca.x,i.y+=ca.y,i.applyMatrix4(g1)}class Rm extends on{constructor(t=null,e=1,n=1,s,o,r,a,c,l=qn,f=qn,h,u){super(null,r,a,c,l,f,s,o,h,u),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Fo extends $n{constructor(t,e,n,s=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){const t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}}const _r=new le,pd=new le,Ec=[],md=new jo,Cm=new le,fa=new Ke,ha=new Qr;class pu extends Ke{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Fo(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,Cm)}computeBoundingBox(){const t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new jo),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,_r),md.copy(t.boundingBox).applyMatrix4(_r),this.boundingBox.union(md)}computeBoundingSphere(){const t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new Qr),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,_r),ha.copy(t.boundingSphere).applyMatrix4(_r),this.boundingSphere.union(ha)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){const n=e.morphTargetInfluences,s=this.morphTexture.source.data.data,o=n.length+1,r=t*o+1;for(let a=0;a<n.length;a++)n[a]=s[r+a]}raycast(t,e){const n=this.matrixWorld,s=this.count;if(fa.geometry=this.geometry,fa.material=this.material,fa.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),ha.copy(this.boundingSphere),ha.applyMatrix4(n),t.ray.intersectsSphere(ha)!==!1))for(let o=0;o<s;o++){this.getMatrixAt(o,_r),pd.multiplyMatrices(n,_r),fa.matrixWorld=pd,fa.raycast(t,Ec);for(let r=0,a=Ec.length;r<a;r++){const c=Ec[r];c.instanceId=o,c.object=this,e.push(c)}Ec.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new Fo(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}setMorphAt(t,e){const n=e.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new Rm(new Float32Array(s*this.count),s,this.count,ru,Zi));const o=this.morphTexture.source.data.data;let r=0;for(let l=0;l<n.length;l++)r+=n[l];const a=this.geometry.morphTargetsRelative?1:1-r,c=s*t;o[c]=a,o.set(n,c+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}}const af=new $,wm=new $,Pm=new Wt;class Ro{constructor(t=new $(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){const s=af.subVectors(n,e).cross(wm.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){const n=t.delta(af),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const o=-(t.start.dot(this.normal)+this.constant)/s;return o<0||o>1?null:e.copy(t.start).addScaledVector(n,o)}intersectsLine(t){const e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const n=e||Pm.getNormalMatrix(t),s=this.coplanarPoint(af).applyMatrix4(t),o=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(o),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}}const yo=new Qr,Dm=new qt(.5,.5),Tc=new $;class mu{constructor(t=new Ro,e=new Ro,n=new Ro,s=new Ro,o=new Ro,r=new Ro){this.planes=[t,e,n,s,o,r]}set(t,e,n,s,o,r){const a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(n),a[3].copy(s),a[4].copy(o),a[5].copy(r),this}copy(t){const e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Ji,n=!1){const s=this.planes,o=t.elements,r=o[0],a=o[1],c=o[2],l=o[3],f=o[4],h=o[5],u=o[6],d=o[7],m=o[8],g=o[9],x=o[10],p=o[11],_=o[12],v=o[13],b=o[14],y=o[15];if(s[0].setComponents(l-r,d-f,p-m,y-_).normalize(),s[1].setComponents(l+r,d+f,p+m,y+_).normalize(),s[2].setComponents(l+a,d+h,p+g,y+v).normalize(),s[3].setComponents(l-a,d-h,p-g,y-v).normalize(),n)s[4].setComponents(c,u,x,b).normalize(),s[5].setComponents(l-c,d-u,p-x,y-b).normalize();else if(s[4].setComponents(l-c,d-u,p-x,y-b).normalize(),e===Ji)s[5].setComponents(l+c,d+u,p+x,y+b).normalize();else if(e===Zc)s[5].setComponents(c,u,x,b).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),yo.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),yo.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(yo)}intersectsSprite(t){yo.center.set(0,0,0);const e=Dm.distanceTo(t.center);return yo.radius=.7071067811865476+e,yo.applyMatrix4(t.matrixWorld),this.intersectsSphere(yo)}intersectsSphere(t){const e=this.planes,n=t.center,s=-t.radius;for(let o=0;o<6;o++)if(e[o].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){const e=this.planes;for(let n=0;n<6;n++){const s=e[n];if(Tc.x=s.normal.x>0?t.max.x:t.min.x,Tc.y=s.normal.y>0?t.max.y:t.min.y,Tc.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(Tc)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}class Im extends Ko{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Pt(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}const xd=new le,Ph=new l1,Ac=new Qr,Rc=new $;class _1 extends Oe{constructor(t=new pi,e=new Im){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}raycast(t,e){const n=this.geometry,s=this.matrixWorld,o=t.params.Points.threshold,r=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Ac.copy(n.boundingSphere),Ac.applyMatrix4(s),Ac.radius+=o,t.ray.intersectsSphere(Ac)===!1)return;xd.copy(s).invert(),Ph.copy(t.ray).applyMatrix4(xd);const a=o/((this.scale.x+this.scale.y+this.scale.z)/3),c=a*a,l=n.index,h=n.attributes.position;if(l!==null){const u=Math.max(0,r.start),d=Math.min(l.count,r.start+r.count);for(let m=u,g=d;m<g;m++){const x=l.getX(m);Rc.fromBufferAttribute(h,x),gd(Rc,x,c,s,t,e,this)}}else{const u=Math.max(0,r.start),d=Math.min(h.count,r.start+r.count);for(let m=u,g=d;m<g;m++)Rc.fromBufferAttribute(h,m),gd(Rc,m,c,s,t,e,this)}}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let o=0,r=s.length;o<r;o++){const a=s[o].name||String(o);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=o}}}}}function gd(i,t,e,n,s,o,r){const a=Ph.distanceSqToPoint(i);if(a<e){const c=new $;Ph.closestPointToPoint(i,c),c.applyMatrix4(n);const l=s.ray.origin.distanceTo(c);if(l<s.near||l>s.far)return;o.push({distance:l,distanceToRay:Math.sqrt(a),point:c,index:t,face:null,faceIndex:null,barycoord:null,object:r})}}class Lm extends on{constructor(t,e,n,s,o,r,a,c,l){super(t,e,n,s,o,r,a,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}}class ml extends on{constructor(t,e,n=Wo,s,o,r,a=qn,c=qn,l,f=Ua,h=1){if(f!==Ua&&f!==za)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const u={width:t,height:e,depth:h};super(u,s,o,r,a,c,f,n,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new hu(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}}class v1 extends on{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}}class Zo extends pi{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};const o=t/2,r=e/2,a=Math.floor(n),c=Math.floor(s),l=a+1,f=c+1,h=t/a,u=e/c,d=[],m=[],g=[],x=[];for(let p=0;p<f;p++){const _=p*u-r;for(let v=0;v<l;v++){const b=v*h-o;m.push(b,-_,0),g.push(0,0,1),x.push(v/a),x.push(1-p/c)}}for(let p=0;p<c;p++)for(let _=0;_<a;_++){const v=_+l*p,b=_+l*(p+1),y=_+1+l*(p+1),M=_+1+l*p;d.push(v,b,M),d.push(b,y,M)}this.setIndex(d),this.setAttribute("position",new fi(m,3)),this.setAttribute("normal",new fi(g,3)),this.setAttribute("uv",new fi(x,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Zo(t.width,t.height,t.widthSegments,t.heightSegments)}}class xu extends pi{constructor(t=1,e=32,n=16,s=0,o=Math.PI*2,r=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:s,phiLength:o,thetaStart:r,thetaLength:a},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));const c=Math.min(r+a,Math.PI);let l=0;const f=[],h=new $,u=new $,d=[],m=[],g=[],x=[];for(let p=0;p<=n;p++){const _=[],v=p/n;let b=0;p===0&&r===0?b=.5/e:p===n&&c===Math.PI&&(b=-.5/e);for(let y=0;y<=e;y++){const M=y/e;h.x=-t*Math.cos(s+M*o)*Math.sin(r+v*a),h.y=t*Math.cos(r+v*a),h.z=t*Math.sin(s+M*o)*Math.sin(r+v*a),m.push(h.x,h.y,h.z),u.copy(h).normalize(),g.push(u.x,u.y,u.z),x.push(M+b,1-v),_.push(l++)}f.push(_)}for(let p=0;p<n;p++)for(let _=0;_<e;_++){const v=f[p][_+1],b=f[p][_],y=f[p+1][_],M=f[p+1][_+1];(p!==0||r>0)&&d.push(v,b,M),(p!==n-1||c<Math.PI)&&d.push(b,y,M)}this.setIndex(d),this.setAttribute("position",new fi(m,3)),this.setAttribute("normal",new fi(g,3)),this.setAttribute("uv",new fi(x,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new xu(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}class Um extends Ko{constructor(t){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new Pt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Pt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=o1,this.normalScale=new qt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ss,this.combine=nu,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class b1 extends Ko{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=R2,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class zm extends Ko{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}let M1=class extends Oe{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Pt(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){const e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}};class Fm extends M1{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Oe.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Pt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}}const cf=new le,_d=new $,vd=new $;class Nm{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new qt(512,512),this.mapType=is,this.map=null,this.mapPass=null,this.matrix=new le,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new mu,this._frameExtents=new qt(1,1),this._viewportCount=1,this._viewports=[new Te(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){const e=this.camera,n=this.matrix;_d.setFromMatrixPosition(t.matrixWorld),e.position.copy(_d),vd.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(vd),e.updateMatrixWorld(),cf.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(cf,e.coordinateSystem,e.reversedDepth),e.reversedDepth?n.set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1):n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(cf)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}}class gu extends uu{constructor(t=-1,e=1,n=1,s=-1,o=.1,r=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=o,this.far=r,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,o,r){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=o,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let o=n-t,r=n+t,a=s+e,c=s-e;if(this.view!==null&&this.view.enabled){const l=(this.right-this.left)/this.view.fullWidth/this.zoom,f=(this.top-this.bottom)/this.view.fullHeight/this.zoom;o+=l*this.view.offsetX,r=o+l*this.view.width,a-=f*this.view.offsetY,c=a-f*this.view.height}this.projectionMatrix.makeOrthographic(o,r,a,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}class Om extends Nm{constructor(){super(new gu(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class Bm extends M1{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Oe.DEFAULT_UP),this.updateMatrix(),this.target=new Oe,this.shadow=new Om}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}}class km extends Dn{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t}}function bd(i,t,e,n){const s=Hm(n);switch(e){case n1:return i*t;case ru:return i*t/s.components*s.byteLength;case au:return i*t/s.components*s.byteLength;case s1:return i*t*2/s.components*s.byteLength;case cu:return i*t*2/s.components*s.byteLength;case i1:return i*t*3/s.components*s.byteLength;case Ai:return i*t*4/s.components*s.byteLength;case lu:return i*t*4/s.components*s.byteLength;case Hc:case Vc:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case Gc:case Wc:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case nh:case sh:return Math.max(i,16)*Math.max(t,8)/4;case eh:case ih:return Math.max(i,8)*Math.max(t,8)/2;case oh:case rh:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case ah:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case ch:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case lh:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case fh:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case hh:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case uh:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case dh:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case ph:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case mh:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case xh:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case gh:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case _h:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case vh:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case bh:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case Mh:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case yh:case Sh:case Eh:return Math.ceil(i/4)*Math.ceil(t/4)*16;case Th:case Ah:return Math.ceil(i/4)*Math.ceil(t/4)*8;case Rh:case Ch:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Hm(i){switch(i){case is:case J0:return{byteLength:1,components:1};case Ia:case Q0:case ja:return{byteLength:2,components:1};case su:case ou:return{byteLength:2,components:4};case Wo:case iu:case Zi:return{byteLength:4,components:1};case t1:case e1:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:eu}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=eu);function y1(){let i=null,t=!1,e=null,n=null;function s(o,r){e(o,r),n=i.requestAnimationFrame(s)}return{start:function(){t!==!0&&e!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(o){e=o},setContext:function(o){i=o}}}function Vm(i){const t=new WeakMap;function e(a,c){const l=a.array,f=a.usage,h=l.byteLength,u=i.createBuffer();i.bindBuffer(c,u),i.bufferData(c,l,f),a.onUploadCallback();let d;if(l instanceof Float32Array)d=i.FLOAT;else if(typeof Float16Array<"u"&&l instanceof Float16Array)d=i.HALF_FLOAT;else if(l instanceof Uint16Array)a.isFloat16BufferAttribute?d=i.HALF_FLOAT:d=i.UNSIGNED_SHORT;else if(l instanceof Int16Array)d=i.SHORT;else if(l instanceof Uint32Array)d=i.UNSIGNED_INT;else if(l instanceof Int32Array)d=i.INT;else if(l instanceof Int8Array)d=i.BYTE;else if(l instanceof Uint8Array)d=i.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)d=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:u,type:d,bytesPerElement:l.BYTES_PER_ELEMENT,version:a.version,size:h}}function n(a,c,l){const f=c.array,h=c.updateRanges;if(i.bindBuffer(l,a),h.length===0)i.bufferSubData(l,0,f);else{h.sort((d,m)=>d.start-m.start);let u=0;for(let d=1;d<h.length;d++){const m=h[u],g=h[d];g.start<=m.start+m.count+1?m.count=Math.max(m.count,g.start+g.count-m.start):(++u,h[u]=g)}h.length=u+1;for(let d=0,m=h.length;d<m;d++){const g=h[d];i.bufferSubData(l,g.start*f.BYTES_PER_ELEMENT,f,g.start,g.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),t.get(a)}function o(a){a.isInterleavedBufferAttribute&&(a=a.data);const c=t.get(a);c&&(i.deleteBuffer(c.buffer),t.delete(a))}function r(a,c){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){const f=t.get(a);(!f||f.version<a.version)&&t.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}const l=t.get(a);if(l===void 0)t.set(a,e(a,c));else if(l.version<a.version){if(l.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(l.buffer,a,c),l.version=a.version}}return{get:s,remove:o,update:r}}var Gm=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Wm=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Xm=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,qm=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,$m=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Ym=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,jm=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Km=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Zm=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,Jm=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Qm=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,tx=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,ex=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,nx=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,ix=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,sx=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,ox=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,rx=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,ax=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,cx=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,lx=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,fx=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,hx=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,ux=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,dx=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,px=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,mx=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,xx=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,gx=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,_x=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,vx="gl_FragColor = linearToOutputTexel( gl_FragColor );",bx=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Mx=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,yx=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Sx=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Ex=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Tx=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Ax=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Rx=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Cx=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,wx=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Px=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Dx=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Ix=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Lx=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Ux=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,zx=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,Fx=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Nx=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Ox=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Bx=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,kx=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Hx=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Vx=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Gx=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Wx=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Xx=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,qx=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,$x=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Yx=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,jx=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Kx=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Zx=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Jx=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Qx=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,t3=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,e3=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,n3=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,i3=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,s3=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,o3=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,r3=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,a3=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,c3=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,l3=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,f3=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,h3=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,u3=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,d3=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,p3=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,m3=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,x3=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,g3=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,_3=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,v3=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,b3=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,M3=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,y3=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,S3=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,E3=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		float depth = unpackRGBAToDepth( texture2D( depths, uv ) );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			return step( depth, compare );
		#else
			return step( compare, depth );
		#endif
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow( sampler2D shadow, vec2 uv, float compare ) {
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			float hard_shadow = step( distribution.x, compare );
		#else
			float hard_shadow = step( compare, distribution.x );
		#endif
		if ( hard_shadow != 1.0 ) {
			float distance = compare - distribution.x;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,T3=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,A3=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,R3=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,C3=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,w3=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,P3=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,D3=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,I3=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,L3=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,U3=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,z3=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,F3=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,N3=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,O3=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,B3=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,k3=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,H3=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const V3=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,G3=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,W3=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,X3=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,q3=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,$3=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Y3=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,j3=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,K3=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Z3=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,J3=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Q3=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,tg=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,eg=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,ng=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,ig=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,sg=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,og=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,rg=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,ag=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,cg=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,lg=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,fg=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,hg=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,ug=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,dg=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,pg=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,mg=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,xg=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,gg=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,_g=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,vg=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,bg=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Mg=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Xt={alphahash_fragment:Gm,alphahash_pars_fragment:Wm,alphamap_fragment:Xm,alphamap_pars_fragment:qm,alphatest_fragment:$m,alphatest_pars_fragment:Ym,aomap_fragment:jm,aomap_pars_fragment:Km,batching_pars_vertex:Zm,batching_vertex:Jm,begin_vertex:Qm,beginnormal_vertex:tx,bsdfs:ex,iridescence_fragment:nx,bumpmap_pars_fragment:ix,clipping_planes_fragment:sx,clipping_planes_pars_fragment:ox,clipping_planes_pars_vertex:rx,clipping_planes_vertex:ax,color_fragment:cx,color_pars_fragment:lx,color_pars_vertex:fx,color_vertex:hx,common:ux,cube_uv_reflection_fragment:dx,defaultnormal_vertex:px,displacementmap_pars_vertex:mx,displacementmap_vertex:xx,emissivemap_fragment:gx,emissivemap_pars_fragment:_x,colorspace_fragment:vx,colorspace_pars_fragment:bx,envmap_fragment:Mx,envmap_common_pars_fragment:yx,envmap_pars_fragment:Sx,envmap_pars_vertex:Ex,envmap_physical_pars_fragment:zx,envmap_vertex:Tx,fog_vertex:Ax,fog_pars_vertex:Rx,fog_fragment:Cx,fog_pars_fragment:wx,gradientmap_pars_fragment:Px,lightmap_pars_fragment:Dx,lights_lambert_fragment:Ix,lights_lambert_pars_fragment:Lx,lights_pars_begin:Ux,lights_toon_fragment:Fx,lights_toon_pars_fragment:Nx,lights_phong_fragment:Ox,lights_phong_pars_fragment:Bx,lights_physical_fragment:kx,lights_physical_pars_fragment:Hx,lights_fragment_begin:Vx,lights_fragment_maps:Gx,lights_fragment_end:Wx,logdepthbuf_fragment:Xx,logdepthbuf_pars_fragment:qx,logdepthbuf_pars_vertex:$x,logdepthbuf_vertex:Yx,map_fragment:jx,map_pars_fragment:Kx,map_particle_fragment:Zx,map_particle_pars_fragment:Jx,metalnessmap_fragment:Qx,metalnessmap_pars_fragment:t3,morphinstance_vertex:e3,morphcolor_vertex:n3,morphnormal_vertex:i3,morphtarget_pars_vertex:s3,morphtarget_vertex:o3,normal_fragment_begin:r3,normal_fragment_maps:a3,normal_pars_fragment:c3,normal_pars_vertex:l3,normal_vertex:f3,normalmap_pars_fragment:h3,clearcoat_normal_fragment_begin:u3,clearcoat_normal_fragment_maps:d3,clearcoat_pars_fragment:p3,iridescence_pars_fragment:m3,opaque_fragment:x3,packing:g3,premultiplied_alpha_fragment:_3,project_vertex:v3,dithering_fragment:b3,dithering_pars_fragment:M3,roughnessmap_fragment:y3,roughnessmap_pars_fragment:S3,shadowmap_pars_fragment:E3,shadowmap_pars_vertex:T3,shadowmap_vertex:A3,shadowmask_pars_fragment:R3,skinbase_vertex:C3,skinning_pars_vertex:w3,skinning_vertex:P3,skinnormal_vertex:D3,specularmap_fragment:I3,specularmap_pars_fragment:L3,tonemapping_fragment:U3,tonemapping_pars_fragment:z3,transmission_fragment:F3,transmission_pars_fragment:N3,uv_pars_fragment:O3,uv_pars_vertex:B3,uv_vertex:k3,worldpos_vertex:H3,background_vert:V3,background_frag:G3,backgroundCube_vert:W3,backgroundCube_frag:X3,cube_vert:q3,cube_frag:$3,depth_vert:Y3,depth_frag:j3,distanceRGBA_vert:K3,distanceRGBA_frag:Z3,equirect_vert:J3,equirect_frag:Q3,linedashed_vert:tg,linedashed_frag:eg,meshbasic_vert:ng,meshbasic_frag:ig,meshlambert_vert:sg,meshlambert_frag:og,meshmatcap_vert:rg,meshmatcap_frag:ag,meshnormal_vert:cg,meshnormal_frag:lg,meshphong_vert:fg,meshphong_frag:hg,meshphysical_vert:ug,meshphysical_frag:dg,meshtoon_vert:pg,meshtoon_frag:mg,points_vert:xg,points_frag:gg,shadow_vert:_g,shadow_frag:vg,sprite_vert:bg,sprite_frag:Mg},pt={common:{diffuse:{value:new Pt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Wt},alphaMap:{value:null},alphaMapTransform:{value:new Wt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Wt}},envmap:{envMap:{value:null},envMapRotation:{value:new Wt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Wt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Wt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Wt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Wt},normalScale:{value:new qt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Wt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Wt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Wt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Wt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Pt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Pt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Wt},alphaTest:{value:0},uvTransform:{value:new Wt}},sprite:{diffuse:{value:new Pt(16777215)},opacity:{value:1},center:{value:new qt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Wt},alphaMap:{value:null},alphaMapTransform:{value:new Wt},alphaTest:{value:0}}},Ki={basic:{uniforms:mn([pt.common,pt.specularmap,pt.envmap,pt.aomap,pt.lightmap,pt.fog]),vertexShader:Xt.meshbasic_vert,fragmentShader:Xt.meshbasic_frag},lambert:{uniforms:mn([pt.common,pt.specularmap,pt.envmap,pt.aomap,pt.lightmap,pt.emissivemap,pt.bumpmap,pt.normalmap,pt.displacementmap,pt.fog,pt.lights,{emissive:{value:new Pt(0)}}]),vertexShader:Xt.meshlambert_vert,fragmentShader:Xt.meshlambert_frag},phong:{uniforms:mn([pt.common,pt.specularmap,pt.envmap,pt.aomap,pt.lightmap,pt.emissivemap,pt.bumpmap,pt.normalmap,pt.displacementmap,pt.fog,pt.lights,{emissive:{value:new Pt(0)},specular:{value:new Pt(1118481)},shininess:{value:30}}]),vertexShader:Xt.meshphong_vert,fragmentShader:Xt.meshphong_frag},standard:{uniforms:mn([pt.common,pt.envmap,pt.aomap,pt.lightmap,pt.emissivemap,pt.bumpmap,pt.normalmap,pt.displacementmap,pt.roughnessmap,pt.metalnessmap,pt.fog,pt.lights,{emissive:{value:new Pt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Xt.meshphysical_vert,fragmentShader:Xt.meshphysical_frag},toon:{uniforms:mn([pt.common,pt.aomap,pt.lightmap,pt.emissivemap,pt.bumpmap,pt.normalmap,pt.displacementmap,pt.gradientmap,pt.fog,pt.lights,{emissive:{value:new Pt(0)}}]),vertexShader:Xt.meshtoon_vert,fragmentShader:Xt.meshtoon_frag},matcap:{uniforms:mn([pt.common,pt.bumpmap,pt.normalmap,pt.displacementmap,pt.fog,{matcap:{value:null}}]),vertexShader:Xt.meshmatcap_vert,fragmentShader:Xt.meshmatcap_frag},points:{uniforms:mn([pt.points,pt.fog]),vertexShader:Xt.points_vert,fragmentShader:Xt.points_frag},dashed:{uniforms:mn([pt.common,pt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Xt.linedashed_vert,fragmentShader:Xt.linedashed_frag},depth:{uniforms:mn([pt.common,pt.displacementmap]),vertexShader:Xt.depth_vert,fragmentShader:Xt.depth_frag},normal:{uniforms:mn([pt.common,pt.bumpmap,pt.normalmap,pt.displacementmap,{opacity:{value:1}}]),vertexShader:Xt.meshnormal_vert,fragmentShader:Xt.meshnormal_frag},sprite:{uniforms:mn([pt.sprite,pt.fog]),vertexShader:Xt.sprite_vert,fragmentShader:Xt.sprite_frag},background:{uniforms:{uvTransform:{value:new Wt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Xt.background_vert,fragmentShader:Xt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Wt}},vertexShader:Xt.backgroundCube_vert,fragmentShader:Xt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Xt.cube_vert,fragmentShader:Xt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Xt.equirect_vert,fragmentShader:Xt.equirect_frag},distanceRGBA:{uniforms:mn([pt.common,pt.displacementmap,{referencePosition:{value:new $},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Xt.distanceRGBA_vert,fragmentShader:Xt.distanceRGBA_frag},shadow:{uniforms:mn([pt.lights,pt.fog,{color:{value:new Pt(0)},opacity:{value:1}}]),vertexShader:Xt.shadow_vert,fragmentShader:Xt.shadow_frag}};Ki.physical={uniforms:mn([Ki.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Wt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Wt},clearcoatNormalScale:{value:new qt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Wt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Wt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Wt},sheen:{value:0},sheenColor:{value:new Pt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Wt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Wt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Wt},transmissionSamplerSize:{value:new qt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Wt},attenuationDistance:{value:0},attenuationColor:{value:new Pt(0)},specularColor:{value:new Pt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Wt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Wt},anisotropyVector:{value:new qt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Wt}}]),vertexShader:Xt.meshphysical_vert,fragmentShader:Xt.meshphysical_frag};const Cc={r:0,b:0,g:0},So=new ss,yg=new le;function Sg(i,t,e,n,s,o,r){const a=new Pt(0);let c=o===!0?0:1,l,f,h=null,u=0,d=null;function m(v){let b=v.isScene===!0?v.background:null;return b&&b.isTexture&&(b=(v.backgroundBlurriness>0?e:t).get(b)),b}function g(v){let b=!1;const y=m(v);y===null?p(a,c):y&&y.isColor&&(p(y,1),b=!0);const M=i.xr.getEnvironmentBlendMode();M==="additive"?n.buffers.color.setClear(0,0,0,1,r):M==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,r),(i.autoClear||b)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function x(v,b){const y=m(b);y&&(y.isCubeTexture||y.mapping===pl)?(f===void 0&&(f=new Ke(new xo(1,1,1),new an({name:"BackgroundCubeMaterial",uniforms:$r(Ki.backgroundCube.uniforms),vertexShader:Ki.backgroundCube.vertexShader,fragmentShader:Ki.backgroundCube.fragmentShader,side:Mn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),f.geometry.deleteAttribute("normal"),f.geometry.deleteAttribute("uv"),f.onBeforeRender=function(M,T,A){this.matrixWorld.copyPosition(A.matrixWorld)},Object.defineProperty(f.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(f)),So.copy(b.backgroundRotation),So.x*=-1,So.y*=-1,So.z*=-1,y.isCubeTexture&&y.isRenderTargetTexture===!1&&(So.y*=-1,So.z*=-1),f.material.uniforms.envMap.value=y,f.material.uniforms.flipEnvMap.value=y.isCubeTexture&&y.isRenderTargetTexture===!1?-1:1,f.material.uniforms.backgroundBlurriness.value=b.backgroundBlurriness,f.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,f.material.uniforms.backgroundRotation.value.setFromMatrix4(yg.makeRotationFromEuler(So)),f.material.toneMapped=ne.getTransfer(y.colorSpace)!==ce,(h!==y||u!==y.version||d!==i.toneMapping)&&(f.material.needsUpdate=!0,h=y,u=y.version,d=i.toneMapping),f.layers.enableAll(),v.unshift(f,f.geometry,f.material,0,0,null)):y&&y.isTexture&&(l===void 0&&(l=new Ke(new Zo(2,2),new an({name:"BackgroundMaterial",uniforms:$r(Ki.background.uniforms),vertexShader:Ki.background.vertexShader,fragmentShader:Ki.background.fragmentShader,side:co,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(l)),l.material.uniforms.t2D.value=y,l.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,l.material.toneMapped=ne.getTransfer(y.colorSpace)!==ce,y.matrixAutoUpdate===!0&&y.updateMatrix(),l.material.uniforms.uvTransform.value.copy(y.matrix),(h!==y||u!==y.version||d!==i.toneMapping)&&(l.material.needsUpdate=!0,h=y,u=y.version,d=i.toneMapping),l.layers.enableAll(),v.unshift(l,l.geometry,l.material,0,0,null))}function p(v,b){v.getRGB(Cc,p1(i)),n.buffers.color.setClear(Cc.r,Cc.g,Cc.b,b,r)}function _(){f!==void 0&&(f.geometry.dispose(),f.material.dispose(),f=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return a},setClearColor:function(v,b=1){a.set(v),c=b,p(a,c)},getClearAlpha:function(){return c},setClearAlpha:function(v){c=v,p(a,c)},render:g,addToRenderList:x,dispose:_}}function Eg(i,t){const e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=u(null);let o=s,r=!1;function a(E,w,P,U,B){let H=!1;const L=h(U,P,w);o!==L&&(o=L,l(o.object)),H=d(E,U,P,B),H&&m(E,U,P,B),B!==null&&t.update(B,i.ELEMENT_ARRAY_BUFFER),(H||r)&&(r=!1,b(E,w,P,U),B!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(B).buffer))}function c(){return i.createVertexArray()}function l(E){return i.bindVertexArray(E)}function f(E){return i.deleteVertexArray(E)}function h(E,w,P){const U=P.wireframe===!0;let B=n[E.id];B===void 0&&(B={},n[E.id]=B);let H=B[w.id];H===void 0&&(H={},B[w.id]=H);let L=H[U];return L===void 0&&(L=u(c()),H[U]=L),L}function u(E){const w=[],P=[],U=[];for(let B=0;B<e;B++)w[B]=0,P[B]=0,U[B]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:w,enabledAttributes:P,attributeDivisors:U,object:E,attributes:{},index:null}}function d(E,w,P,U){const B=o.attributes,H=w.attributes;let L=0;const N=P.getAttributes();for(const I in N)if(N[I].location>=0){const W=B[I];let Y=H[I];if(Y===void 0&&(I==="instanceMatrix"&&E.instanceMatrix&&(Y=E.instanceMatrix),I==="instanceColor"&&E.instanceColor&&(Y=E.instanceColor)),W===void 0||W.attribute!==Y||Y&&W.data!==Y.data)return!0;L++}return o.attributesNum!==L||o.index!==U}function m(E,w,P,U){const B={},H=w.attributes;let L=0;const N=P.getAttributes();for(const I in N)if(N[I].location>=0){let W=H[I];W===void 0&&(I==="instanceMatrix"&&E.instanceMatrix&&(W=E.instanceMatrix),I==="instanceColor"&&E.instanceColor&&(W=E.instanceColor));const Y={};Y.attribute=W,W&&W.data&&(Y.data=W.data),B[I]=Y,L++}o.attributes=B,o.attributesNum=L,o.index=U}function g(){const E=o.newAttributes;for(let w=0,P=E.length;w<P;w++)E[w]=0}function x(E){p(E,0)}function p(E,w){const P=o.newAttributes,U=o.enabledAttributes,B=o.attributeDivisors;P[E]=1,U[E]===0&&(i.enableVertexAttribArray(E),U[E]=1),B[E]!==w&&(i.vertexAttribDivisor(E,w),B[E]=w)}function _(){const E=o.newAttributes,w=o.enabledAttributes;for(let P=0,U=w.length;P<U;P++)w[P]!==E[P]&&(i.disableVertexAttribArray(P),w[P]=0)}function v(E,w,P,U,B,H,L){L===!0?i.vertexAttribIPointer(E,w,P,B,H):i.vertexAttribPointer(E,w,P,U,B,H)}function b(E,w,P,U){g();const B=U.attributes,H=P.getAttributes(),L=w.defaultAttributeValues;for(const N in H){const I=H[N];if(I.location>=0){let O=B[N];if(O===void 0&&(N==="instanceMatrix"&&E.instanceMatrix&&(O=E.instanceMatrix),N==="instanceColor"&&E.instanceColor&&(O=E.instanceColor)),O!==void 0){const W=O.normalized,Y=O.itemSize,et=t.get(O);if(et===void 0)continue;const z=et.buffer,q=et.type,rt=et.bytesPerElement,j=q===i.INT||q===i.UNSIGNED_INT||O.gpuType===iu;if(O.isInterleavedBufferAttribute){const J=O.data,ft=J.stride,gt=O.offset;if(J.isInstancedInterleavedBuffer){for(let _t=0;_t<I.locationSize;_t++)p(I.location+_t,J.meshPerAttribute);E.isInstancedMesh!==!0&&U._maxInstanceCount===void 0&&(U._maxInstanceCount=J.meshPerAttribute*J.count)}else for(let _t=0;_t<I.locationSize;_t++)x(I.location+_t);i.bindBuffer(i.ARRAY_BUFFER,z);for(let _t=0;_t<I.locationSize;_t++)v(I.location+_t,Y/I.locationSize,q,W,ft*rt,(gt+Y/I.locationSize*_t)*rt,j)}else{if(O.isInstancedBufferAttribute){for(let J=0;J<I.locationSize;J++)p(I.location+J,O.meshPerAttribute);E.isInstancedMesh!==!0&&U._maxInstanceCount===void 0&&(U._maxInstanceCount=O.meshPerAttribute*O.count)}else for(let J=0;J<I.locationSize;J++)x(I.location+J);i.bindBuffer(i.ARRAY_BUFFER,z);for(let J=0;J<I.locationSize;J++)v(I.location+J,Y/I.locationSize,q,W,Y*rt,Y/I.locationSize*J*rt,j)}}else if(L!==void 0){const W=L[N];if(W!==void 0)switch(W.length){case 2:i.vertexAttrib2fv(I.location,W);break;case 3:i.vertexAttrib3fv(I.location,W);break;case 4:i.vertexAttrib4fv(I.location,W);break;default:i.vertexAttrib1fv(I.location,W)}}}}_()}function y(){A();for(const E in n){const w=n[E];for(const P in w){const U=w[P];for(const B in U)f(U[B].object),delete U[B];delete w[P]}delete n[E]}}function M(E){if(n[E.id]===void 0)return;const w=n[E.id];for(const P in w){const U=w[P];for(const B in U)f(U[B].object),delete U[B];delete w[P]}delete n[E.id]}function T(E){for(const w in n){const P=n[w];if(P[E.id]===void 0)continue;const U=P[E.id];for(const B in U)f(U[B].object),delete U[B];delete P[E.id]}}function A(){S(),r=!0,o!==s&&(o=s,l(o.object))}function S(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:A,resetDefaultState:S,dispose:y,releaseStatesOfGeometry:M,releaseStatesOfProgram:T,initAttributes:g,enableAttribute:x,disableUnusedAttributes:_}}function Tg(i,t,e){let n;function s(l){n=l}function o(l,f){i.drawArrays(n,l,f),e.update(f,n,1)}function r(l,f,h){h!==0&&(i.drawArraysInstanced(n,l,f,h),e.update(f,n,h))}function a(l,f,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,f,0,h);let d=0;for(let m=0;m<h;m++)d+=f[m];e.update(d,n,1)}function c(l,f,h,u){if(h===0)return;const d=t.get("WEBGL_multi_draw");if(d===null)for(let m=0;m<l.length;m++)r(l[m],f[m],u[m]);else{d.multiDrawArraysInstancedWEBGL(n,l,0,f,0,u,0,h);let m=0;for(let g=0;g<h;g++)m+=f[g]*u[g];e.update(m,n,1)}}this.setMode=s,this.render=o,this.renderInstances=r,this.renderMultiDraw=a,this.renderMultiDrawInstances=c}function Ag(i,t,e,n){let s;function o(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){const T=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(T.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function r(T){return!(T!==Ai&&n.convert(T)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(T){const A=T===ja&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(T!==is&&n.convert(T)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&T!==Zi&&!A)}function c(T){if(T==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";T="mediump"}return T==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=e.precision!==void 0?e.precision:"highp";const f=c(l);f!==l&&(console.warn("THREE.WebGLRenderer:",l,"not supported, using",f,"instead."),l=f);const h=e.logarithmicDepthBuffer===!0,u=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),d=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),m=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),g=i.getParameter(i.MAX_TEXTURE_SIZE),x=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),p=i.getParameter(i.MAX_VERTEX_ATTRIBS),_=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),v=i.getParameter(i.MAX_VARYING_VECTORS),b=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),y=m>0,M=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:o,getMaxPrecision:c,textureFormatReadable:r,textureTypeReadable:a,precision:l,logarithmicDepthBuffer:h,reversedDepthBuffer:u,maxTextures:d,maxVertexTextures:m,maxTextureSize:g,maxCubemapSize:x,maxAttributes:p,maxVertexUniforms:_,maxVaryings:v,maxFragmentUniforms:b,vertexTextures:y,maxSamples:M}}function Rg(i){const t=this;let e=null,n=0,s=!1,o=!1;const r=new Ro,a=new Wt,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(h,u){const d=h.length!==0||u||n!==0||s;return s=u,n=h.length,d},this.beginShadows=function(){o=!0,f(null)},this.endShadows=function(){o=!1},this.setGlobalState=function(h,u){e=f(h,u,0)},this.setState=function(h,u,d){const m=h.clippingPlanes,g=h.clipIntersection,x=h.clipShadows,p=i.get(h);if(!s||m===null||m.length===0||o&&!x)o?f(null):l();else{const _=o?0:n,v=_*4;let b=p.clippingState||null;c.value=b,b=f(m,u,v,d);for(let y=0;y!==v;++y)b[y]=e[y];p.clippingState=b,this.numIntersection=g?this.numPlanes:0,this.numPlanes+=_}};function l(){c.value!==e&&(c.value=e,c.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function f(h,u,d,m){const g=h!==null?h.length:0;let x=null;if(g!==0){if(x=c.value,m!==!0||x===null){const p=d+g*4,_=u.matrixWorldInverse;a.getNormalMatrix(_),(x===null||x.length<p)&&(x=new Float32Array(p));for(let v=0,b=d;v!==g;++v,b+=4)r.copy(h[v]).applyMatrix4(_,a),r.normal.toArray(x,b),x[b+3]=r.constant}c.value=x,c.needsUpdate=!0}return t.numPlanes=g,t.numIntersection=0,x}}function Cg(i){let t=new WeakMap;function e(r,a){return a===Zf?r.mapping=Wr:a===Jf&&(r.mapping=Xr),r}function n(r){if(r&&r.isTexture){const a=r.mapping;if(a===Zf||a===Jf)if(t.has(r)){const c=t.get(r).texture;return e(c,r.mapping)}else{const c=r.image;if(c&&c.height>0){const l=new Sm(c.height);return l.fromEquirectangularTexture(i,r),t.set(r,l),r.addEventListener("dispose",s),e(l.texture,r.mapping)}else return null}}return r}function s(r){const a=r.target;a.removeEventListener("dispose",s);const c=t.get(a);c!==void 0&&(t.delete(a),c.dispose())}function o(){t=new WeakMap}return{get:n,dispose:o}}const wr=4,Md=[.125,.215,.35,.446,.526,.582],Po=20,lf=new gu,yd=new Pt;let ff=null,hf=0,uf=0,df=!1;const Co=(1+Math.sqrt(5))/2,vr=1/Co,Sd=[new $(-Co,vr,0),new $(Co,vr,0),new $(-vr,0,Co),new $(vr,0,Co),new $(0,Co,-vr),new $(0,Co,vr),new $(-1,1,-1),new $(1,1,-1),new $(-1,1,1),new $(1,1,1)],wg=new $;class Ed{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,s=100,o={}){const{size:r=256,position:a=wg}=o;ff=this._renderer.getRenderTarget(),hf=this._renderer.getActiveCubeFace(),uf=this._renderer.getActiveMipmapLevel(),df=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(r);const c=this._allocateTargets();return c.depthBuffer=!0,this._sceneToCubeUV(t,n,s,c,a),e>0&&this._blur(c,0,0,e),this._applyPMREM(c),this._cleanup(c),c}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Rd(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Ad(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(ff,hf,uf),this._renderer.xr.enabled=df,t.scissorTest=!1,wc(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===Wr||t.mapping===Xr?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),ff=this._renderer.getRenderTarget(),hf=this._renderer.getActiveCubeFace(),uf=this._renderer.getActiveMipmapLevel(),df=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:ci,minFilter:ci,generateMipmaps:!1,type:ja,format:Ai,colorSpace:qr,depthBuffer:!1},s=Td(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Td(t,e,n);const{_lodMax:o}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=Pg(o)),this._blurMaterial=Dg(o,t,e)}return s}_compileMaterial(t){const e=new Ke(this._lodPlanes[0],t);this._renderer.compile(e,lf)}_sceneToCubeUV(t,e,n,s,o){const c=new Dn(90,1,e,n),l=[1,-1,1,1,1,1],f=[1,1,1,-1,-1,-1],h=this._renderer,u=h.autoClear,d=h.toneMapping;h.getClearColor(yd),h.toneMapping=so,h.autoClear=!1,h.state.buffers.depth.getReversed()&&(h.setRenderTarget(s),h.clearDepth(),h.setRenderTarget(null));const g=new zr({name:"PMREM.Background",side:Mn,depthWrite:!1,depthTest:!1}),x=new Ke(new xo,g);let p=!1;const _=t.background;_?_.isColor&&(g.color.copy(_),t.background=null,p=!0):(g.color.copy(yd),p=!0);for(let v=0;v<6;v++){const b=v%3;b===0?(c.up.set(0,l[v],0),c.position.set(o.x,o.y,o.z),c.lookAt(o.x+f[v],o.y,o.z)):b===1?(c.up.set(0,0,l[v]),c.position.set(o.x,o.y,o.z),c.lookAt(o.x,o.y+f[v],o.z)):(c.up.set(0,l[v],0),c.position.set(o.x,o.y,o.z),c.lookAt(o.x,o.y,o.z+f[v]));const y=this._cubeSize;wc(s,b*y,v>2?y:0,y,y),h.setRenderTarget(s),p&&h.render(x,c),h.render(t,c)}x.geometry.dispose(),x.material.dispose(),h.toneMapping=d,h.autoClear=u,t.background=_}_textureToCubeUV(t,e){const n=this._renderer,s=t.mapping===Wr||t.mapping===Xr;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=Rd()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Ad());const o=s?this._cubemapMaterial:this._equirectMaterial,r=new Ke(this._lodPlanes[0],o),a=o.uniforms;a.envMap.value=t;const c=this._cubeSize;wc(e,0,0,3*c,2*c),n.setRenderTarget(e),n.render(r,lf)}_applyPMREM(t){const e=this._renderer,n=e.autoClear;e.autoClear=!1;const s=this._lodPlanes.length;for(let o=1;o<s;o++){const r=Math.sqrt(this._sigmas[o]*this._sigmas[o]-this._sigmas[o-1]*this._sigmas[o-1]),a=Sd[(s-o-1)%Sd.length];this._blur(t,o-1,o,r,a)}e.autoClear=n}_blur(t,e,n,s,o){const r=this._pingPongRenderTarget;this._halfBlur(t,r,e,n,s,"latitudinal",o),this._halfBlur(r,t,n,n,s,"longitudinal",o)}_halfBlur(t,e,n,s,o,r,a){const c=this._renderer,l=this._blurMaterial;r!=="latitudinal"&&r!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const f=3,h=new Ke(this._lodPlanes[s],l),u=l.uniforms,d=this._sizeLods[n]-1,m=isFinite(o)?Math.PI/(2*d):2*Math.PI/(2*Po-1),g=o/m,x=isFinite(o)?1+Math.floor(f*g):Po;x>Po&&console.warn(`sigmaRadians, ${o}, is too large and will clip, as it requested ${x} samples when the maximum is set to ${Po}`);const p=[];let _=0;for(let T=0;T<Po;++T){const A=T/g,S=Math.exp(-A*A/2);p.push(S),T===0?_+=S:T<x&&(_+=2*S)}for(let T=0;T<p.length;T++)p[T]=p[T]/_;u.envMap.value=t.texture,u.samples.value=x,u.weights.value=p,u.latitudinal.value=r==="latitudinal",a&&(u.poleAxis.value=a);const{_lodMax:v}=this;u.dTheta.value=m,u.mipInt.value=v-n;const b=this._sizeLods[s],y=3*b*(s>v-wr?s-v+wr:0),M=4*(this._cubeSize-b);wc(e,y,M,3*b,2*b),c.setRenderTarget(e),c.render(h,lf)}}function Pg(i){const t=[],e=[],n=[];let s=i;const o=i-wr+1+Md.length;for(let r=0;r<o;r++){const a=Math.pow(2,s);e.push(a);let c=1/a;r>i-wr?c=Md[r-i+wr-1]:r===0&&(c=0),n.push(c);const l=1/(a-2),f=-l,h=1+l,u=[f,f,h,f,h,h,f,f,h,h,f,h],d=6,m=6,g=3,x=2,p=1,_=new Float32Array(g*m*d),v=new Float32Array(x*m*d),b=new Float32Array(p*m*d);for(let M=0;M<d;M++){const T=M%3*2/3-1,A=M>2?0:-1,S=[T,A,0,T+2/3,A,0,T+2/3,A+1,0,T,A,0,T+2/3,A+1,0,T,A+1,0];_.set(S,g*m*M),v.set(u,x*m*M);const E=[M,M,M,M,M,M];b.set(E,p*m*M)}const y=new pi;y.setAttribute("position",new $n(_,g)),y.setAttribute("uv",new $n(v,x)),y.setAttribute("faceIndex",new $n(b,p)),t.push(y),s>wr&&s--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function Td(i,t,e){const n=new Fi(i,t,e);return n.texture.mapping=pl,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function wc(i,t,e,n,s){i.viewport.set(t,e,n,s),i.scissor.set(t,e,n,s)}function Dg(i,t,e){const n=new Float32Array(Po),s=new $(0,1,0);return new an({name:"SphericalGaussianBlur",defines:{n:Po,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:_u(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:io,depthTest:!1,depthWrite:!1})}function Ad(){return new an({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:_u(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:io,depthTest:!1,depthWrite:!1})}function Rd(){return new an({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:_u(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:io,depthTest:!1,depthWrite:!1})}function _u(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function Ig(i){let t=new WeakMap,e=null;function n(a){if(a&&a.isTexture){const c=a.mapping,l=c===Zf||c===Jf,f=c===Wr||c===Xr;if(l||f){let h=t.get(a);const u=h!==void 0?h.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==u)return e===null&&(e=new Ed(i)),h=l?e.fromEquirectangular(a,h):e.fromCubemap(a,h),h.texture.pmremVersion=a.pmremVersion,t.set(a,h),h.texture;if(h!==void 0)return h.texture;{const d=a.image;return l&&d&&d.height>0||f&&d&&s(d)?(e===null&&(e=new Ed(i)),h=l?e.fromEquirectangular(a):e.fromCubemap(a),h.texture.pmremVersion=a.pmremVersion,t.set(a,h),a.addEventListener("dispose",o),h.texture):null}}}return a}function s(a){let c=0;const l=6;for(let f=0;f<l;f++)a[f]!==void 0&&c++;return c===l}function o(a){const c=a.target;c.removeEventListener("dispose",o);const l=t.get(c);l!==void 0&&(t.delete(c),l.dispose())}function r(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:r}}function Lg(i){const t={};function e(n){if(t[n]!==void 0)return t[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){const s=e(n);return s===null&&Na("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function Ug(i,t,e,n){const s={},o=new WeakMap;function r(h){const u=h.target;u.index!==null&&t.remove(u.index);for(const m in u.attributes)t.remove(u.attributes[m]);u.removeEventListener("dispose",r),delete s[u.id];const d=o.get(u);d&&(t.remove(d),o.delete(u)),n.releaseStatesOfGeometry(u),u.isInstancedBufferGeometry===!0&&delete u._maxInstanceCount,e.memory.geometries--}function a(h,u){return s[u.id]===!0||(u.addEventListener("dispose",r),s[u.id]=!0,e.memory.geometries++),u}function c(h){const u=h.attributes;for(const d in u)t.update(u[d],i.ARRAY_BUFFER)}function l(h){const u=[],d=h.index,m=h.attributes.position;let g=0;if(d!==null){const _=d.array;g=d.version;for(let v=0,b=_.length;v<b;v+=3){const y=_[v+0],M=_[v+1],T=_[v+2];u.push(y,M,M,T,T,y)}}else if(m!==void 0){const _=m.array;g=m.version;for(let v=0,b=_.length/3-1;v<b;v+=3){const y=v+0,M=v+1,T=v+2;u.push(y,M,M,T,T,y)}}else return;const x=new(a1(u)?d1:u1)(u,1);x.version=g;const p=o.get(h);p&&t.remove(p),o.set(h,x)}function f(h){const u=o.get(h);if(u){const d=h.index;d!==null&&u.version<d.version&&l(h)}else l(h);return o.get(h)}return{get:a,update:c,getWireframeAttribute:f}}function zg(i,t,e){let n;function s(u){n=u}let o,r;function a(u){o=u.type,r=u.bytesPerElement}function c(u,d){i.drawElements(n,d,o,u*r),e.update(d,n,1)}function l(u,d,m){m!==0&&(i.drawElementsInstanced(n,d,o,u*r,m),e.update(d,n,m))}function f(u,d,m){if(m===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,d,0,o,u,0,m);let x=0;for(let p=0;p<m;p++)x+=d[p];e.update(x,n,1)}function h(u,d,m,g){if(m===0)return;const x=t.get("WEBGL_multi_draw");if(x===null)for(let p=0;p<u.length;p++)l(u[p]/r,d[p],g[p]);else{x.multiDrawElementsInstancedWEBGL(n,d,0,o,u,0,g,0,m);let p=0;for(let _=0;_<m;_++)p+=d[_]*g[_];e.update(p,n,1)}}this.setMode=s,this.setIndex=a,this.render=c,this.renderInstances=l,this.renderMultiDraw=f,this.renderMultiDrawInstances=h}function Fg(i){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(o,r,a){switch(e.calls++,r){case i.TRIANGLES:e.triangles+=a*(o/3);break;case i.LINES:e.lines+=a*(o/2);break;case i.LINE_STRIP:e.lines+=a*(o-1);break;case i.LINE_LOOP:e.lines+=a*o;break;case i.POINTS:e.points+=a*o;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",r);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function Ng(i,t,e){const n=new WeakMap,s=new Te;function o(r,a,c){const l=r.morphTargetInfluences,f=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,h=f!==void 0?f.length:0;let u=n.get(a);if(u===void 0||u.count!==h){let E=function(){A.dispose(),n.delete(a),a.removeEventListener("dispose",E)};var d=E;u!==void 0&&u.texture.dispose();const m=a.morphAttributes.position!==void 0,g=a.morphAttributes.normal!==void 0,x=a.morphAttributes.color!==void 0,p=a.morphAttributes.position||[],_=a.morphAttributes.normal||[],v=a.morphAttributes.color||[];let b=0;m===!0&&(b=1),g===!0&&(b=2),x===!0&&(b=3);let y=a.attributes.position.count*b,M=1;y>t.maxTextureSize&&(M=Math.ceil(y/t.maxTextureSize),y=t.maxTextureSize);const T=new Float32Array(y*M*4*h),A=new c1(T,y,M,h);A.type=Zi,A.needsUpdate=!0;const S=b*4;for(let w=0;w<h;w++){const P=p[w],U=_[w],B=v[w],H=y*M*4*w;for(let L=0;L<P.count;L++){const N=L*S;m===!0&&(s.fromBufferAttribute(P,L),T[H+N+0]=s.x,T[H+N+1]=s.y,T[H+N+2]=s.z,T[H+N+3]=0),g===!0&&(s.fromBufferAttribute(U,L),T[H+N+4]=s.x,T[H+N+5]=s.y,T[H+N+6]=s.z,T[H+N+7]=0),x===!0&&(s.fromBufferAttribute(B,L),T[H+N+8]=s.x,T[H+N+9]=s.y,T[H+N+10]=s.z,T[H+N+11]=B.itemSize===4?s.w:1)}}u={count:h,texture:A,size:new qt(y,M)},n.set(a,u),a.addEventListener("dispose",E)}if(r.isInstancedMesh===!0&&r.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",r.morphTexture,e);else{let m=0;for(let x=0;x<l.length;x++)m+=l[x];const g=a.morphTargetsRelative?1:1-m;c.getUniforms().setValue(i,"morphTargetBaseInfluence",g),c.getUniforms().setValue(i,"morphTargetInfluences",l)}c.getUniforms().setValue(i,"morphTargetsTexture",u.texture,e),c.getUniforms().setValue(i,"morphTargetsTextureSize",u.size)}return{update:o}}function Og(i,t,e,n){let s=new WeakMap;function o(c){const l=n.render.frame,f=c.geometry,h=t.get(c,f);if(s.get(h)!==l&&(t.update(h),s.set(h,l)),c.isInstancedMesh&&(c.hasEventListener("dispose",a)===!1&&c.addEventListener("dispose",a),s.get(c)!==l&&(e.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,i.ARRAY_BUFFER),s.set(c,l))),c.isSkinnedMesh){const u=c.skeleton;s.get(u)!==l&&(u.update(),s.set(u,l))}return h}function r(){s=new WeakMap}function a(c){const l=c.target;l.removeEventListener("dispose",a),e.remove(l.instanceMatrix),l.instanceColor!==null&&e.remove(l.instanceColor)}return{update:o,dispose:r}}const S1=new on,Cd=new ml(1,1),E1=new c1,T1=new rm,A1=new m1,wd=[],Pd=[],Dd=new Float32Array(16),Id=new Float32Array(9),Ld=new Float32Array(4);function ta(i,t,e){const n=i[0];if(n<=0||n>0)return i;const s=t*e;let o=wd[s];if(o===void 0&&(o=new Float32Array(s),wd[s]=o),t!==0){n.toArray(o,0);for(let r=1,a=0;r!==t;++r)a+=e,i[r].toArray(o,a)}return o}function Be(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function ke(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function xl(i,t){let e=Pd[t];e===void 0&&(e=new Int32Array(t),Pd[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function Bg(i,t){const e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function kg(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Be(e,t))return;i.uniform2fv(this.addr,t),ke(e,t)}}function Hg(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Be(e,t))return;i.uniform3fv(this.addr,t),ke(e,t)}}function Vg(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Be(e,t))return;i.uniform4fv(this.addr,t),ke(e,t)}}function Gg(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(Be(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),ke(e,t)}else{if(Be(e,n))return;Ld.set(n),i.uniformMatrix2fv(this.addr,!1,Ld),ke(e,n)}}function Wg(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(Be(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),ke(e,t)}else{if(Be(e,n))return;Id.set(n),i.uniformMatrix3fv(this.addr,!1,Id),ke(e,n)}}function Xg(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(Be(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),ke(e,t)}else{if(Be(e,n))return;Dd.set(n),i.uniformMatrix4fv(this.addr,!1,Dd),ke(e,n)}}function qg(i,t){const e=this.cache;e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function $g(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Be(e,t))return;i.uniform2iv(this.addr,t),ke(e,t)}}function Yg(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Be(e,t))return;i.uniform3iv(this.addr,t),ke(e,t)}}function jg(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Be(e,t))return;i.uniform4iv(this.addr,t),ke(e,t)}}function Kg(i,t){const e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function Zg(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Be(e,t))return;i.uniform2uiv(this.addr,t),ke(e,t)}}function Jg(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Be(e,t))return;i.uniform3uiv(this.addr,t),ke(e,t)}}function Qg(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Be(e,t))return;i.uniform4uiv(this.addr,t),ke(e,t)}}function t4(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let o;this.type===i.SAMPLER_2D_SHADOW?(Cd.compareFunction=r1,o=Cd):o=S1,e.setTexture2D(t||o,s)}function e4(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||T1,s)}function n4(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTextureCube(t||A1,s)}function i4(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||E1,s)}function s4(i){switch(i){case 5126:return Bg;case 35664:return kg;case 35665:return Hg;case 35666:return Vg;case 35674:return Gg;case 35675:return Wg;case 35676:return Xg;case 5124:case 35670:return qg;case 35667:case 35671:return $g;case 35668:case 35672:return Yg;case 35669:case 35673:return jg;case 5125:return Kg;case 36294:return Zg;case 36295:return Jg;case 36296:return Qg;case 35678:case 36198:case 36298:case 36306:case 35682:return t4;case 35679:case 36299:case 36307:return e4;case 35680:case 36300:case 36308:case 36293:return n4;case 36289:case 36303:case 36311:case 36292:return i4}}function o4(i,t){i.uniform1fv(this.addr,t)}function r4(i,t){const e=ta(t,this.size,2);i.uniform2fv(this.addr,e)}function a4(i,t){const e=ta(t,this.size,3);i.uniform3fv(this.addr,e)}function c4(i,t){const e=ta(t,this.size,4);i.uniform4fv(this.addr,e)}function l4(i,t){const e=ta(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function f4(i,t){const e=ta(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function h4(i,t){const e=ta(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function u4(i,t){i.uniform1iv(this.addr,t)}function d4(i,t){i.uniform2iv(this.addr,t)}function p4(i,t){i.uniform3iv(this.addr,t)}function m4(i,t){i.uniform4iv(this.addr,t)}function x4(i,t){i.uniform1uiv(this.addr,t)}function g4(i,t){i.uniform2uiv(this.addr,t)}function _4(i,t){i.uniform3uiv(this.addr,t)}function v4(i,t){i.uniform4uiv(this.addr,t)}function b4(i,t,e){const n=this.cache,s=t.length,o=xl(e,s);Be(n,o)||(i.uniform1iv(this.addr,o),ke(n,o));for(let r=0;r!==s;++r)e.setTexture2D(t[r]||S1,o[r])}function M4(i,t,e){const n=this.cache,s=t.length,o=xl(e,s);Be(n,o)||(i.uniform1iv(this.addr,o),ke(n,o));for(let r=0;r!==s;++r)e.setTexture3D(t[r]||T1,o[r])}function y4(i,t,e){const n=this.cache,s=t.length,o=xl(e,s);Be(n,o)||(i.uniform1iv(this.addr,o),ke(n,o));for(let r=0;r!==s;++r)e.setTextureCube(t[r]||A1,o[r])}function S4(i,t,e){const n=this.cache,s=t.length,o=xl(e,s);Be(n,o)||(i.uniform1iv(this.addr,o),ke(n,o));for(let r=0;r!==s;++r)e.setTexture2DArray(t[r]||E1,o[r])}function E4(i){switch(i){case 5126:return o4;case 35664:return r4;case 35665:return a4;case 35666:return c4;case 35674:return l4;case 35675:return f4;case 35676:return h4;case 5124:case 35670:return u4;case 35667:case 35671:return d4;case 35668:case 35672:return p4;case 35669:case 35673:return m4;case 5125:return x4;case 36294:return g4;case 36295:return _4;case 36296:return v4;case 35678:case 36198:case 36298:case 36306:case 35682:return b4;case 35679:case 36299:case 36307:return M4;case 35680:case 36300:case 36308:case 36293:return y4;case 36289:case 36303:case 36311:case 36292:return S4}}class T4{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=s4(e.type)}}class A4{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=E4(e.type)}}class R4{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){const s=this.seq;for(let o=0,r=s.length;o!==r;++o){const a=s[o];a.setValue(t,e[a.id],n)}}}const pf=/(\w+)(\])?(\[|\.)?/g;function Ud(i,t){i.seq.push(t),i.map[t.id]=t}function C4(i,t,e){const n=i.name,s=n.length;for(pf.lastIndex=0;;){const o=pf.exec(n),r=pf.lastIndex;let a=o[1];const c=o[2]==="]",l=o[3];if(c&&(a=a|0),l===void 0||l==="["&&r+2===s){Ud(e,l===void 0?new T4(a,i,t):new A4(a,i,t));break}else{let h=e.map[a];h===void 0&&(h=new R4(a),Ud(e,h)),e=h}}}class Xc{constructor(t,e){this.seq=[],this.map={};const n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){const o=t.getActiveUniform(e,s),r=t.getUniformLocation(e,o.name);C4(o,r,this)}}setValue(t,e,n,s){const o=this.map[e];o!==void 0&&o.setValue(t,n,s)}setOptional(t,e,n){const s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let o=0,r=e.length;o!==r;++o){const a=e[o],c=n[a.id];c.needsUpdate!==!1&&a.setValue(t,c.value,s)}}static seqWithValue(t,e){const n=[];for(let s=0,o=t.length;s!==o;++s){const r=t[s];r.id in e&&n.push(r)}return n}}function zd(i,t,e){const n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}const w4=37297;let P4=0;function D4(i,t){const e=i.split(`
`),n=[],s=Math.max(t-6,0),o=Math.min(t+6,e.length);for(let r=s;r<o;r++){const a=r+1;n.push(`${a===t?">":" "} ${a}: ${e[r]}`)}return n.join(`
`)}const Fd=new Wt;function I4(i){ne._getMatrix(Fd,ne.workingColorSpace,i);const t=`mat3( ${Fd.elements.map(e=>e.toFixed(4))} )`;switch(ne.getTransfer(i)){case Kc:return[t,"LinearTransferOETF"];case ce:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function Nd(i,t,e){const n=i.getShaderParameter(t,i.COMPILE_STATUS),o=(i.getShaderInfoLog(t)||"").trim();if(n&&o==="")return"";const r=/ERROR: 0:(\d+)/.exec(o);if(r){const a=parseInt(r[1]);return e.toUpperCase()+`

`+o+`

`+D4(i.getShaderSource(t),a)}else return o}function L4(i,t){const e=I4(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function U4(i,t){let e;switch(t){case v2:e="Linear";break;case b2:e="Reinhard";break;case M2:e="Cineon";break;case y2:e="ACESFilmic";break;case E2:e="AgX";break;case T2:e="Neutral";break;case S2:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}const Pc=new $;function z4(){ne.getLuminanceCoefficients(Pc);const i=Pc.x.toFixed(4),t=Pc.y.toFixed(4),e=Pc.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function F4(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(_a).join(`
`)}function N4(i){const t=[];for(const e in i){const n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function O4(i,t){const e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){const o=i.getActiveAttrib(t,s),r=o.name;let a=1;o.type===i.FLOAT_MAT2&&(a=2),o.type===i.FLOAT_MAT3&&(a=3),o.type===i.FLOAT_MAT4&&(a=4),e[r]={type:o.type,location:i.getAttribLocation(t,r),locationSize:a}}return e}function _a(i){return i!==""}function Od(i,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function Bd(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const B4=/^[ \t]*#include +<([\w\d./]+)>/gm;function Dh(i){return i.replace(B4,H4)}const k4=new Map;function H4(i,t){let e=Xt[t];if(e===void 0){const n=k4.get(t);if(n!==void 0)e=Xt[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return Dh(e)}const V4=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function kd(i){return i.replace(V4,G4)}function G4(i,t,e,n){let s="";for(let o=parseInt(t);o<parseInt(e);o++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+o+" ]").replace(/UNROLLED_LOOP_INDEX/g,o);return s}function Hd(i){let t=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?t+=`
#define HIGH_PRECISION`:i.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function W4(i){let t="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===j0?t="SHADOWMAP_TYPE_PCF":i.shadowMapType===K0?t="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===xs&&(t="SHADOWMAP_TYPE_VSM"),t}function X4(i){let t="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case Wr:case Xr:t="ENVMAP_TYPE_CUBE";break;case pl:t="ENVMAP_TYPE_CUBE_UV";break}return t}function q4(i){let t="ENVMAP_MODE_REFLECTION";return i.envMap&&i.envMapMode===Xr&&(t="ENVMAP_MODE_REFRACTION"),t}function $4(i){let t="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case nu:t="ENVMAP_BLENDING_MULTIPLY";break;case g2:t="ENVMAP_BLENDING_MIX";break;case _2:t="ENVMAP_BLENDING_ADD";break}return t}function Y4(i){const t=i.envMapCubeUVHeight;if(t===null)return null;const e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:n,maxMip:e}}function j4(i,t,e,n){const s=i.getContext(),o=e.defines;let r=e.vertexShader,a=e.fragmentShader;const c=W4(e),l=X4(e),f=q4(e),h=$4(e),u=Y4(e),d=F4(e),m=N4(o),g=s.createProgram();let x,p,_=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(x=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m].filter(_a).join(`
`),x.length>0&&(x+=`
`),p=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m].filter(_a).join(`
`),p.length>0&&(p+=`
`)):(x=[Hd(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+f:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(_a).join(`
`),p=[Hd(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+l:"",e.envMap?"#define "+f:"",e.envMap?"#define "+h:"",u?"#define CUBEUV_TEXEL_WIDTH "+u.texelWidth:"",u?"#define CUBEUV_TEXEL_HEIGHT "+u.texelHeight:"",u?"#define CUBEUV_MAX_MIP "+u.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==so?"#define TONE_MAPPING":"",e.toneMapping!==so?Xt.tonemapping_pars_fragment:"",e.toneMapping!==so?U4("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Xt.colorspace_pars_fragment,L4("linearToOutputTexel",e.outputColorSpace),z4(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(_a).join(`
`)),r=Dh(r),r=Od(r,e),r=Bd(r,e),a=Dh(a),a=Od(a,e),a=Bd(a,e),r=kd(r),a=kd(a),e.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,x=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+x,p=["#define varying in",e.glslVersion===$u?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===$u?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);const v=_+x+r,b=_+p+a,y=zd(s,s.VERTEX_SHADER,v),M=zd(s,s.FRAGMENT_SHADER,b);s.attachShader(g,y),s.attachShader(g,M),e.index0AttributeName!==void 0?s.bindAttribLocation(g,0,e.index0AttributeName):e.morphTargets===!0&&s.bindAttribLocation(g,0,"position"),s.linkProgram(g);function T(w){if(i.debug.checkShaderErrors){const P=s.getProgramInfoLog(g)||"",U=s.getShaderInfoLog(y)||"",B=s.getShaderInfoLog(M)||"",H=P.trim(),L=U.trim(),N=B.trim();let I=!0,O=!0;if(s.getProgramParameter(g,s.LINK_STATUS)===!1)if(I=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,g,y,M);else{const W=Nd(s,y,"vertex"),Y=Nd(s,M,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(g,s.VALIDATE_STATUS)+`

Material Name: `+w.name+`
Material Type: `+w.type+`

Program Info Log: `+H+`
`+W+`
`+Y)}else H!==""?console.warn("THREE.WebGLProgram: Program Info Log:",H):(L===""||N==="")&&(O=!1);O&&(w.diagnostics={runnable:I,programLog:H,vertexShader:{log:L,prefix:x},fragmentShader:{log:N,prefix:p}})}s.deleteShader(y),s.deleteShader(M),A=new Xc(s,g),S=O4(s,g)}let A;this.getUniforms=function(){return A===void 0&&T(this),A};let S;this.getAttributes=function(){return S===void 0&&T(this),S};let E=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return E===!1&&(E=s.getProgramParameter(g,w4)),E},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(g),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=P4++,this.cacheKey=t,this.usedTimes=1,this.program=g,this.vertexShader=y,this.fragmentShader=M,this}let K4=0;class Z4{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){const e=t.vertexShader,n=t.fragmentShader,s=this._getShaderStage(e),o=this._getShaderStage(n),r=this._getShaderCacheForMaterial(t);return r.has(s)===!1&&(r.add(s),s.usedTimes++),r.has(o)===!1&&(r.add(o),o.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){const e=this.shaderCache;let n=e.get(t);return n===void 0&&(n=new J4(t),e.set(t,n)),n}}class J4{constructor(t){this.id=K4++,this.code=t,this.usedTimes=0}}function Q4(i,t,e,n,s,o,r){const a=new f1,c=new Z4,l=new Set,f=[],h=s.logarithmicDepthBuffer,u=s.vertexTextures;let d=s.precision;const m={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function g(S){return l.add(S),S===0?"uv":`uv${S}`}function x(S,E,w,P,U){const B=P.fog,H=U.geometry,L=S.isMeshStandardMaterial?P.environment:null,N=(S.isMeshStandardMaterial?e:t).get(S.envMap||L),I=N&&N.mapping===pl?N.image.height:null,O=m[S.type];S.precision!==null&&(d=s.getMaxPrecision(S.precision),d!==S.precision&&console.warn("THREE.WebGLProgram.getParameters:",S.precision,"not supported, using",d,"instead."));const W=H.morphAttributes.position||H.morphAttributes.normal||H.morphAttributes.color,Y=W!==void 0?W.length:0;let et=0;H.morphAttributes.position!==void 0&&(et=1),H.morphAttributes.normal!==void 0&&(et=2),H.morphAttributes.color!==void 0&&(et=3);let z,q,rt,j;if(O){const ie=Ki[O];z=ie.vertexShader,q=ie.fragmentShader}else z=S.vertexShader,q=S.fragmentShader,c.update(S),rt=c.getVertexShaderID(S),j=c.getFragmentShaderID(S);const J=i.getRenderTarget(),ft=i.state.buffers.depth.getReversed(),gt=U.isInstancedMesh===!0,_t=U.isBatchedMesh===!0,It=!!S.map,te=!!S.matcap,F=!!N,$t=!!S.aoMap,Lt=!!S.lightMap,Tt=!!S.bumpMap,lt=!!S.normalMap,Qt=!!S.displacementMap,bt=!!S.emissiveMap,Ft=!!S.metalnessMap,Jt=!!S.roughnessMap,re=S.anisotropy>0,D=S.clearcoat>0,R=S.dispersion>0,X=S.iridescence>0,tt=S.sheen>0,it=S.transmission>0,Q=re&&!!S.anisotropyMap,wt=D&&!!S.clearcoatMap,ht=D&&!!S.clearcoatNormalMap,At=D&&!!S.clearcoatRoughnessMap,Rt=X&&!!S.iridescenceMap,at=X&&!!S.iridescenceThicknessMap,vt=tt&&!!S.sheenColorMap,Bt=tt&&!!S.sheenRoughnessMap,Ct=!!S.specularMap,mt=!!S.specularColorMap,Gt=!!S.specularIntensityMap,k=it&&!!S.transmissionMap,ct=it&&!!S.thicknessMap,ut=!!S.gradientMap,yt=!!S.alphaMap,st=S.alphaTest>0,nt=!!S.alphaHash,Et=!!S.extensions;let Vt=so;S.toneMapped&&(J===null||J.isXRRenderTarget===!0)&&(Vt=i.toneMapping);const ue={shaderID:O,shaderType:S.type,shaderName:S.name,vertexShader:z,fragmentShader:q,defines:S.defines,customVertexShaderID:rt,customFragmentShaderID:j,isRawShaderMaterial:S.isRawShaderMaterial===!0,glslVersion:S.glslVersion,precision:d,batching:_t,batchingColor:_t&&U._colorsTexture!==null,instancing:gt,instancingColor:gt&&U.instanceColor!==null,instancingMorph:gt&&U.morphTexture!==null,supportsVertexTextures:u,outputColorSpace:J===null?i.outputColorSpace:J.isXRRenderTarget===!0?J.texture.colorSpace:qr,alphaToCoverage:!!S.alphaToCoverage,map:It,matcap:te,envMap:F,envMapMode:F&&N.mapping,envMapCubeUVHeight:I,aoMap:$t,lightMap:Lt,bumpMap:Tt,normalMap:lt,displacementMap:u&&Qt,emissiveMap:bt,normalMapObjectSpace:lt&&S.normalMapType===w2,normalMapTangentSpace:lt&&S.normalMapType===o1,metalnessMap:Ft,roughnessMap:Jt,anisotropy:re,anisotropyMap:Q,clearcoat:D,clearcoatMap:wt,clearcoatNormalMap:ht,clearcoatRoughnessMap:At,dispersion:R,iridescence:X,iridescenceMap:Rt,iridescenceThicknessMap:at,sheen:tt,sheenColorMap:vt,sheenRoughnessMap:Bt,specularMap:Ct,specularColorMap:mt,specularIntensityMap:Gt,transmission:it,transmissionMap:k,thicknessMap:ct,gradientMap:ut,opaque:S.transparent===!1&&S.blending===Lr&&S.alphaToCoverage===!1,alphaMap:yt,alphaTest:st,alphaHash:nt,combine:S.combine,mapUv:It&&g(S.map.channel),aoMapUv:$t&&g(S.aoMap.channel),lightMapUv:Lt&&g(S.lightMap.channel),bumpMapUv:Tt&&g(S.bumpMap.channel),normalMapUv:lt&&g(S.normalMap.channel),displacementMapUv:Qt&&g(S.displacementMap.channel),emissiveMapUv:bt&&g(S.emissiveMap.channel),metalnessMapUv:Ft&&g(S.metalnessMap.channel),roughnessMapUv:Jt&&g(S.roughnessMap.channel),anisotropyMapUv:Q&&g(S.anisotropyMap.channel),clearcoatMapUv:wt&&g(S.clearcoatMap.channel),clearcoatNormalMapUv:ht&&g(S.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:At&&g(S.clearcoatRoughnessMap.channel),iridescenceMapUv:Rt&&g(S.iridescenceMap.channel),iridescenceThicknessMapUv:at&&g(S.iridescenceThicknessMap.channel),sheenColorMapUv:vt&&g(S.sheenColorMap.channel),sheenRoughnessMapUv:Bt&&g(S.sheenRoughnessMap.channel),specularMapUv:Ct&&g(S.specularMap.channel),specularColorMapUv:mt&&g(S.specularColorMap.channel),specularIntensityMapUv:Gt&&g(S.specularIntensityMap.channel),transmissionMapUv:k&&g(S.transmissionMap.channel),thicknessMapUv:ct&&g(S.thicknessMap.channel),alphaMapUv:yt&&g(S.alphaMap.channel),vertexTangents:!!H.attributes.tangent&&(lt||re),vertexColors:S.vertexColors,vertexAlphas:S.vertexColors===!0&&!!H.attributes.color&&H.attributes.color.itemSize===4,pointsUvs:U.isPoints===!0&&!!H.attributes.uv&&(It||yt),fog:!!B,useFog:S.fog===!0,fogExp2:!!B&&B.isFogExp2,flatShading:S.flatShading===!0&&S.wireframe===!1,sizeAttenuation:S.sizeAttenuation===!0,logarithmicDepthBuffer:h,reversedDepthBuffer:ft,skinning:U.isSkinnedMesh===!0,morphTargets:H.morphAttributes.position!==void 0,morphNormals:H.morphAttributes.normal!==void 0,morphColors:H.morphAttributes.color!==void 0,morphTargetsCount:Y,morphTextureStride:et,numDirLights:E.directional.length,numPointLights:E.point.length,numSpotLights:E.spot.length,numSpotLightMaps:E.spotLightMap.length,numRectAreaLights:E.rectArea.length,numHemiLights:E.hemi.length,numDirLightShadows:E.directionalShadowMap.length,numPointLightShadows:E.pointShadowMap.length,numSpotLightShadows:E.spotShadowMap.length,numSpotLightShadowsWithMaps:E.numSpotLightShadowsWithMaps,numLightProbes:E.numLightProbes,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:S.dithering,shadowMapEnabled:i.shadowMap.enabled&&w.length>0,shadowMapType:i.shadowMap.type,toneMapping:Vt,decodeVideoTexture:It&&S.map.isVideoTexture===!0&&ne.getTransfer(S.map.colorSpace)===ce,decodeVideoTextureEmissive:bt&&S.emissiveMap.isVideoTexture===!0&&ne.getTransfer(S.emissiveMap.colorSpace)===ce,premultipliedAlpha:S.premultipliedAlpha,doubleSided:S.side===bs,flipSided:S.side===Mn,useDepthPacking:S.depthPacking>=0,depthPacking:S.depthPacking||0,index0AttributeName:S.index0AttributeName,extensionClipCullDistance:Et&&S.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Et&&S.extensions.multiDraw===!0||_t)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:S.customProgramCacheKey()};return ue.vertexUv1s=l.has(1),ue.vertexUv2s=l.has(2),ue.vertexUv3s=l.has(3),l.clear(),ue}function p(S){const E=[];if(S.shaderID?E.push(S.shaderID):(E.push(S.customVertexShaderID),E.push(S.customFragmentShaderID)),S.defines!==void 0)for(const w in S.defines)E.push(w),E.push(S.defines[w]);return S.isRawShaderMaterial===!1&&(_(E,S),v(E,S),E.push(i.outputColorSpace)),E.push(S.customProgramCacheKey),E.join()}function _(S,E){S.push(E.precision),S.push(E.outputColorSpace),S.push(E.envMapMode),S.push(E.envMapCubeUVHeight),S.push(E.mapUv),S.push(E.alphaMapUv),S.push(E.lightMapUv),S.push(E.aoMapUv),S.push(E.bumpMapUv),S.push(E.normalMapUv),S.push(E.displacementMapUv),S.push(E.emissiveMapUv),S.push(E.metalnessMapUv),S.push(E.roughnessMapUv),S.push(E.anisotropyMapUv),S.push(E.clearcoatMapUv),S.push(E.clearcoatNormalMapUv),S.push(E.clearcoatRoughnessMapUv),S.push(E.iridescenceMapUv),S.push(E.iridescenceThicknessMapUv),S.push(E.sheenColorMapUv),S.push(E.sheenRoughnessMapUv),S.push(E.specularMapUv),S.push(E.specularColorMapUv),S.push(E.specularIntensityMapUv),S.push(E.transmissionMapUv),S.push(E.thicknessMapUv),S.push(E.combine),S.push(E.fogExp2),S.push(E.sizeAttenuation),S.push(E.morphTargetsCount),S.push(E.morphAttributeCount),S.push(E.numDirLights),S.push(E.numPointLights),S.push(E.numSpotLights),S.push(E.numSpotLightMaps),S.push(E.numHemiLights),S.push(E.numRectAreaLights),S.push(E.numDirLightShadows),S.push(E.numPointLightShadows),S.push(E.numSpotLightShadows),S.push(E.numSpotLightShadowsWithMaps),S.push(E.numLightProbes),S.push(E.shadowMapType),S.push(E.toneMapping),S.push(E.numClippingPlanes),S.push(E.numClipIntersection),S.push(E.depthPacking)}function v(S,E){a.disableAll(),E.supportsVertexTextures&&a.enable(0),E.instancing&&a.enable(1),E.instancingColor&&a.enable(2),E.instancingMorph&&a.enable(3),E.matcap&&a.enable(4),E.envMap&&a.enable(5),E.normalMapObjectSpace&&a.enable(6),E.normalMapTangentSpace&&a.enable(7),E.clearcoat&&a.enable(8),E.iridescence&&a.enable(9),E.alphaTest&&a.enable(10),E.vertexColors&&a.enable(11),E.vertexAlphas&&a.enable(12),E.vertexUv1s&&a.enable(13),E.vertexUv2s&&a.enable(14),E.vertexUv3s&&a.enable(15),E.vertexTangents&&a.enable(16),E.anisotropy&&a.enable(17),E.alphaHash&&a.enable(18),E.batching&&a.enable(19),E.dispersion&&a.enable(20),E.batchingColor&&a.enable(21),E.gradientMap&&a.enable(22),S.push(a.mask),a.disableAll(),E.fog&&a.enable(0),E.useFog&&a.enable(1),E.flatShading&&a.enable(2),E.logarithmicDepthBuffer&&a.enable(3),E.reversedDepthBuffer&&a.enable(4),E.skinning&&a.enable(5),E.morphTargets&&a.enable(6),E.morphNormals&&a.enable(7),E.morphColors&&a.enable(8),E.premultipliedAlpha&&a.enable(9),E.shadowMapEnabled&&a.enable(10),E.doubleSided&&a.enable(11),E.flipSided&&a.enable(12),E.useDepthPacking&&a.enable(13),E.dithering&&a.enable(14),E.transmission&&a.enable(15),E.sheen&&a.enable(16),E.opaque&&a.enable(17),E.pointsUvs&&a.enable(18),E.decodeVideoTexture&&a.enable(19),E.decodeVideoTextureEmissive&&a.enable(20),E.alphaToCoverage&&a.enable(21),S.push(a.mask)}function b(S){const E=m[S.type];let w;if(E){const P=Ki[E];w=vm.clone(P.uniforms)}else w=S.uniforms;return w}function y(S,E){let w;for(let P=0,U=f.length;P<U;P++){const B=f[P];if(B.cacheKey===E){w=B,++w.usedTimes;break}}return w===void 0&&(w=new j4(i,E,S,o),f.push(w)),w}function M(S){if(--S.usedTimes===0){const E=f.indexOf(S);f[E]=f[f.length-1],f.pop(),S.destroy()}}function T(S){c.remove(S)}function A(){c.dispose()}return{getParameters:x,getProgramCacheKey:p,getUniforms:b,acquireProgram:y,releaseProgram:M,releaseShaderCache:T,programs:f,dispose:A}}function t5(){let i=new WeakMap;function t(r){return i.has(r)}function e(r){let a=i.get(r);return a===void 0&&(a={},i.set(r,a)),a}function n(r){i.delete(r)}function s(r,a,c){i.get(r)[a]=c}function o(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:o}}function e5(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.z!==t.z?i.z-t.z:i.id-t.id}function Vd(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function Gd(){const i=[];let t=0;const e=[],n=[],s=[];function o(){t=0,e.length=0,n.length=0,s.length=0}function r(h,u,d,m,g,x){let p=i[t];return p===void 0?(p={id:h.id,object:h,geometry:u,material:d,groupOrder:m,renderOrder:h.renderOrder,z:g,group:x},i[t]=p):(p.id=h.id,p.object=h,p.geometry=u,p.material=d,p.groupOrder=m,p.renderOrder=h.renderOrder,p.z=g,p.group=x),t++,p}function a(h,u,d,m,g,x){const p=r(h,u,d,m,g,x);d.transmission>0?n.push(p):d.transparent===!0?s.push(p):e.push(p)}function c(h,u,d,m,g,x){const p=r(h,u,d,m,g,x);d.transmission>0?n.unshift(p):d.transparent===!0?s.unshift(p):e.unshift(p)}function l(h,u){e.length>1&&e.sort(h||e5),n.length>1&&n.sort(u||Vd),s.length>1&&s.sort(u||Vd)}function f(){for(let h=t,u=i.length;h<u;h++){const d=i[h];if(d.id===null)break;d.id=null,d.object=null,d.geometry=null,d.material=null,d.group=null}}return{opaque:e,transmissive:n,transparent:s,init:o,push:a,unshift:c,finish:f,sort:l}}function n5(){let i=new WeakMap;function t(n,s){const o=i.get(n);let r;return o===void 0?(r=new Gd,i.set(n,[r])):s>=o.length?(r=new Gd,o.push(r)):r=o[s],r}function e(){i=new WeakMap}return{get:t,dispose:e}}function i5(){const i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new $,color:new Pt};break;case"SpotLight":e={position:new $,direction:new $,color:new Pt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new $,color:new Pt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new $,skyColor:new Pt,groundColor:new Pt};break;case"RectAreaLight":e={color:new Pt,position:new $,halfWidth:new $,halfHeight:new $};break}return i[t.id]=e,e}}}function s5(){const i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new qt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new qt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new qt,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}let o5=0;function r5(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function a5(i){const t=new i5,e=s5(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)n.probe.push(new $);const s=new $,o=new le,r=new le;function a(l){let f=0,h=0,u=0;for(let S=0;S<9;S++)n.probe[S].set(0,0,0);let d=0,m=0,g=0,x=0,p=0,_=0,v=0,b=0,y=0,M=0,T=0;l.sort(r5);for(let S=0,E=l.length;S<E;S++){const w=l[S],P=w.color,U=w.intensity,B=w.distance,H=w.shadow&&w.shadow.map?w.shadow.map.texture:null;if(w.isAmbientLight)f+=P.r*U,h+=P.g*U,u+=P.b*U;else if(w.isLightProbe){for(let L=0;L<9;L++)n.probe[L].addScaledVector(w.sh.coefficients[L],U);T++}else if(w.isDirectionalLight){const L=t.get(w);if(L.color.copy(w.color).multiplyScalar(w.intensity),w.castShadow){const N=w.shadow,I=e.get(w);I.shadowIntensity=N.intensity,I.shadowBias=N.bias,I.shadowNormalBias=N.normalBias,I.shadowRadius=N.radius,I.shadowMapSize=N.mapSize,n.directionalShadow[d]=I,n.directionalShadowMap[d]=H,n.directionalShadowMatrix[d]=w.shadow.matrix,_++}n.directional[d]=L,d++}else if(w.isSpotLight){const L=t.get(w);L.position.setFromMatrixPosition(w.matrixWorld),L.color.copy(P).multiplyScalar(U),L.distance=B,L.coneCos=Math.cos(w.angle),L.penumbraCos=Math.cos(w.angle*(1-w.penumbra)),L.decay=w.decay,n.spot[g]=L;const N=w.shadow;if(w.map&&(n.spotLightMap[y]=w.map,y++,N.updateMatrices(w),w.castShadow&&M++),n.spotLightMatrix[g]=N.matrix,w.castShadow){const I=e.get(w);I.shadowIntensity=N.intensity,I.shadowBias=N.bias,I.shadowNormalBias=N.normalBias,I.shadowRadius=N.radius,I.shadowMapSize=N.mapSize,n.spotShadow[g]=I,n.spotShadowMap[g]=H,b++}g++}else if(w.isRectAreaLight){const L=t.get(w);L.color.copy(P).multiplyScalar(U),L.halfWidth.set(w.width*.5,0,0),L.halfHeight.set(0,w.height*.5,0),n.rectArea[x]=L,x++}else if(w.isPointLight){const L=t.get(w);if(L.color.copy(w.color).multiplyScalar(w.intensity),L.distance=w.distance,L.decay=w.decay,w.castShadow){const N=w.shadow,I=e.get(w);I.shadowIntensity=N.intensity,I.shadowBias=N.bias,I.shadowNormalBias=N.normalBias,I.shadowRadius=N.radius,I.shadowMapSize=N.mapSize,I.shadowCameraNear=N.camera.near,I.shadowCameraFar=N.camera.far,n.pointShadow[m]=I,n.pointShadowMap[m]=H,n.pointShadowMatrix[m]=w.shadow.matrix,v++}n.point[m]=L,m++}else if(w.isHemisphereLight){const L=t.get(w);L.skyColor.copy(w.color).multiplyScalar(U),L.groundColor.copy(w.groundColor).multiplyScalar(U),n.hemi[p]=L,p++}}x>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=pt.LTC_FLOAT_1,n.rectAreaLTC2=pt.LTC_FLOAT_2):(n.rectAreaLTC1=pt.LTC_HALF_1,n.rectAreaLTC2=pt.LTC_HALF_2)),n.ambient[0]=f,n.ambient[1]=h,n.ambient[2]=u;const A=n.hash;(A.directionalLength!==d||A.pointLength!==m||A.spotLength!==g||A.rectAreaLength!==x||A.hemiLength!==p||A.numDirectionalShadows!==_||A.numPointShadows!==v||A.numSpotShadows!==b||A.numSpotMaps!==y||A.numLightProbes!==T)&&(n.directional.length=d,n.spot.length=g,n.rectArea.length=x,n.point.length=m,n.hemi.length=p,n.directionalShadow.length=_,n.directionalShadowMap.length=_,n.pointShadow.length=v,n.pointShadowMap.length=v,n.spotShadow.length=b,n.spotShadowMap.length=b,n.directionalShadowMatrix.length=_,n.pointShadowMatrix.length=v,n.spotLightMatrix.length=b+y-M,n.spotLightMap.length=y,n.numSpotLightShadowsWithMaps=M,n.numLightProbes=T,A.directionalLength=d,A.pointLength=m,A.spotLength=g,A.rectAreaLength=x,A.hemiLength=p,A.numDirectionalShadows=_,A.numPointShadows=v,A.numSpotShadows=b,A.numSpotMaps=y,A.numLightProbes=T,n.version=o5++)}function c(l,f){let h=0,u=0,d=0,m=0,g=0;const x=f.matrixWorldInverse;for(let p=0,_=l.length;p<_;p++){const v=l[p];if(v.isDirectionalLight){const b=n.directional[h];b.direction.setFromMatrixPosition(v.matrixWorld),s.setFromMatrixPosition(v.target.matrixWorld),b.direction.sub(s),b.direction.transformDirection(x),h++}else if(v.isSpotLight){const b=n.spot[d];b.position.setFromMatrixPosition(v.matrixWorld),b.position.applyMatrix4(x),b.direction.setFromMatrixPosition(v.matrixWorld),s.setFromMatrixPosition(v.target.matrixWorld),b.direction.sub(s),b.direction.transformDirection(x),d++}else if(v.isRectAreaLight){const b=n.rectArea[m];b.position.setFromMatrixPosition(v.matrixWorld),b.position.applyMatrix4(x),r.identity(),o.copy(v.matrixWorld),o.premultiply(x),r.extractRotation(o),b.halfWidth.set(v.width*.5,0,0),b.halfHeight.set(0,v.height*.5,0),b.halfWidth.applyMatrix4(r),b.halfHeight.applyMatrix4(r),m++}else if(v.isPointLight){const b=n.point[u];b.position.setFromMatrixPosition(v.matrixWorld),b.position.applyMatrix4(x),u++}else if(v.isHemisphereLight){const b=n.hemi[g];b.direction.setFromMatrixPosition(v.matrixWorld),b.direction.transformDirection(x),g++}}}return{setup:a,setupView:c,state:n}}function Wd(i){const t=new a5(i),e=[],n=[];function s(f){l.camera=f,e.length=0,n.length=0}function o(f){e.push(f)}function r(f){n.push(f)}function a(){t.setup(e)}function c(f){t.setupView(e,f)}const l={lightsArray:e,shadowsArray:n,camera:null,lights:t,transmissionRenderTarget:{}};return{init:s,state:l,setupLights:a,setupLightsView:c,pushLight:o,pushShadow:r}}function c5(i){let t=new WeakMap;function e(s,o=0){const r=t.get(s);let a;return r===void 0?(a=new Wd(i),t.set(s,[a])):o>=r.length?(a=new Wd(i),r.push(a)):a=r[o],a}function n(){t=new WeakMap}return{get:e,dispose:n}}const l5=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,f5=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function h5(i,t,e){let n=new mu;const s=new qt,o=new qt,r=new Te,a=new b1({depthPacking:C2}),c=new zm,l={},f=e.maxTextureSize,h={[co]:Mn,[Mn]:co,[bs]:bs},u=new an({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new qt},radius:{value:4}},vertexShader:l5,fragmentShader:f5}),d=u.clone();d.defines.HORIZONTAL_PASS=1;const m=new pi;m.setAttribute("position",new $n(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const g=new Ke(m,u),x=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=j0;let p=this.type;this.render=function(M,T,A){if(x.enabled===!1||x.autoUpdate===!1&&x.needsUpdate===!1||M.length===0)return;const S=i.getRenderTarget(),E=i.getActiveCubeFace(),w=i.getActiveMipmapLevel(),P=i.state;P.setBlending(io),P.buffers.depth.getReversed()===!0?P.buffers.color.setClear(0,0,0,0):P.buffers.color.setClear(1,1,1,1),P.buffers.depth.setTest(!0),P.setScissorTest(!1);const U=p!==xs&&this.type===xs,B=p===xs&&this.type!==xs;for(let H=0,L=M.length;H<L;H++){const N=M[H],I=N.shadow;if(I===void 0){console.warn("THREE.WebGLShadowMap:",N,"has no shadow.");continue}if(I.autoUpdate===!1&&I.needsUpdate===!1)continue;s.copy(I.mapSize);const O=I.getFrameExtents();if(s.multiply(O),o.copy(I.mapSize),(s.x>f||s.y>f)&&(s.x>f&&(o.x=Math.floor(f/O.x),s.x=o.x*O.x,I.mapSize.x=o.x),s.y>f&&(o.y=Math.floor(f/O.y),s.y=o.y*O.y,I.mapSize.y=o.y)),I.map===null||U===!0||B===!0){const Y=this.type!==xs?{minFilter:qn,magFilter:qn}:{};I.map!==null&&I.map.dispose(),I.map=new Fi(s.x,s.y,Y),I.map.texture.name=N.name+".shadowMap",I.camera.updateProjectionMatrix()}i.setRenderTarget(I.map),i.clear();const W=I.getViewportCount();for(let Y=0;Y<W;Y++){const et=I.getViewport(Y);r.set(o.x*et.x,o.y*et.y,o.x*et.z,o.y*et.w),P.viewport(r),I.updateMatrices(N,Y),n=I.getFrustum(),b(T,A,I.camera,N,this.type)}I.isPointLightShadow!==!0&&this.type===xs&&_(I,A),I.needsUpdate=!1}p=this.type,x.needsUpdate=!1,i.setRenderTarget(S,E,w)};function _(M,T){const A=t.update(g);u.defines.VSM_SAMPLES!==M.blurSamples&&(u.defines.VSM_SAMPLES=M.blurSamples,d.defines.VSM_SAMPLES=M.blurSamples,u.needsUpdate=!0,d.needsUpdate=!0),M.mapPass===null&&(M.mapPass=new Fi(s.x,s.y)),u.uniforms.shadow_pass.value=M.map.texture,u.uniforms.resolution.value=M.mapSize,u.uniforms.radius.value=M.radius,i.setRenderTarget(M.mapPass),i.clear(),i.renderBufferDirect(T,null,A,u,g,null),d.uniforms.shadow_pass.value=M.mapPass.texture,d.uniforms.resolution.value=M.mapSize,d.uniforms.radius.value=M.radius,i.setRenderTarget(M.map),i.clear(),i.renderBufferDirect(T,null,A,d,g,null)}function v(M,T,A,S){let E=null;const w=A.isPointLight===!0?M.customDistanceMaterial:M.customDepthMaterial;if(w!==void 0)E=w;else if(E=A.isPointLight===!0?c:a,i.localClippingEnabled&&T.clipShadows===!0&&Array.isArray(T.clippingPlanes)&&T.clippingPlanes.length!==0||T.displacementMap&&T.displacementScale!==0||T.alphaMap&&T.alphaTest>0||T.map&&T.alphaTest>0||T.alphaToCoverage===!0){const P=E.uuid,U=T.uuid;let B=l[P];B===void 0&&(B={},l[P]=B);let H=B[U];H===void 0&&(H=E.clone(),B[U]=H,T.addEventListener("dispose",y)),E=H}if(E.visible=T.visible,E.wireframe=T.wireframe,S===xs?E.side=T.shadowSide!==null?T.shadowSide:T.side:E.side=T.shadowSide!==null?T.shadowSide:h[T.side],E.alphaMap=T.alphaMap,E.alphaTest=T.alphaToCoverage===!0?.5:T.alphaTest,E.map=T.map,E.clipShadows=T.clipShadows,E.clippingPlanes=T.clippingPlanes,E.clipIntersection=T.clipIntersection,E.displacementMap=T.displacementMap,E.displacementScale=T.displacementScale,E.displacementBias=T.displacementBias,E.wireframeLinewidth=T.wireframeLinewidth,E.linewidth=T.linewidth,A.isPointLight===!0&&E.isMeshDistanceMaterial===!0){const P=i.properties.get(E);P.light=A}return E}function b(M,T,A,S,E){if(M.visible===!1)return;if(M.layers.test(T.layers)&&(M.isMesh||M.isLine||M.isPoints)&&(M.castShadow||M.receiveShadow&&E===xs)&&(!M.frustumCulled||n.intersectsObject(M))){M.modelViewMatrix.multiplyMatrices(A.matrixWorldInverse,M.matrixWorld);const U=t.update(M),B=M.material;if(Array.isArray(B)){const H=U.groups;for(let L=0,N=H.length;L<N;L++){const I=H[L],O=B[I.materialIndex];if(O&&O.visible){const W=v(M,O,S,E);M.onBeforeShadow(i,M,T,A,U,W,I),i.renderBufferDirect(A,null,U,W,M,I),M.onAfterShadow(i,M,T,A,U,W,I)}}}else if(B.visible){const H=v(M,B,S,E);M.onBeforeShadow(i,M,T,A,U,H,null),i.renderBufferDirect(A,null,U,H,M,null),M.onAfterShadow(i,M,T,A,U,H,null)}}const P=M.children;for(let U=0,B=P.length;U<B;U++)b(P[U],T,A,S,E)}function y(M){M.target.removeEventListener("dispose",y);for(const A in l){const S=l[A],E=M.target.uuid;E in S&&(S[E].dispose(),delete S[E])}}}const u5={[Wf]:Xf,[qf]:jf,[$f]:Kf,[Gr]:Yf,[Xf]:Wf,[jf]:qf,[Kf]:$f,[Yf]:Gr};function d5(i,t){function e(){let k=!1;const ct=new Te;let ut=null;const yt=new Te(0,0,0,0);return{setMask:function(st){ut!==st&&!k&&(i.colorMask(st,st,st,st),ut=st)},setLocked:function(st){k=st},setClear:function(st,nt,Et,Vt,ue){ue===!0&&(st*=Vt,nt*=Vt,Et*=Vt),ct.set(st,nt,Et,Vt),yt.equals(ct)===!1&&(i.clearColor(st,nt,Et,Vt),yt.copy(ct))},reset:function(){k=!1,ut=null,yt.set(-1,0,0,0)}}}function n(){let k=!1,ct=!1,ut=null,yt=null,st=null;return{setReversed:function(nt){if(ct!==nt){const Et=t.get("EXT_clip_control");nt?Et.clipControlEXT(Et.LOWER_LEFT_EXT,Et.ZERO_TO_ONE_EXT):Et.clipControlEXT(Et.LOWER_LEFT_EXT,Et.NEGATIVE_ONE_TO_ONE_EXT),ct=nt;const Vt=st;st=null,this.setClear(Vt)}},getReversed:function(){return ct},setTest:function(nt){nt?J(i.DEPTH_TEST):ft(i.DEPTH_TEST)},setMask:function(nt){ut!==nt&&!k&&(i.depthMask(nt),ut=nt)},setFunc:function(nt){if(ct&&(nt=u5[nt]),yt!==nt){switch(nt){case Wf:i.depthFunc(i.NEVER);break;case Xf:i.depthFunc(i.ALWAYS);break;case qf:i.depthFunc(i.LESS);break;case Gr:i.depthFunc(i.LEQUAL);break;case $f:i.depthFunc(i.EQUAL);break;case Yf:i.depthFunc(i.GEQUAL);break;case jf:i.depthFunc(i.GREATER);break;case Kf:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}yt=nt}},setLocked:function(nt){k=nt},setClear:function(nt){st!==nt&&(ct&&(nt=1-nt),i.clearDepth(nt),st=nt)},reset:function(){k=!1,ut=null,yt=null,st=null,ct=!1}}}function s(){let k=!1,ct=null,ut=null,yt=null,st=null,nt=null,Et=null,Vt=null,ue=null;return{setTest:function(ie){k||(ie?J(i.STENCIL_TEST):ft(i.STENCIL_TEST))},setMask:function(ie){ct!==ie&&!k&&(i.stencilMask(ie),ct=ie)},setFunc:function(ie,cs,Bi){(ut!==ie||yt!==cs||st!==Bi)&&(i.stencilFunc(ie,cs,Bi),ut=ie,yt=cs,st=Bi)},setOp:function(ie,cs,Bi){(nt!==ie||Et!==cs||Vt!==Bi)&&(i.stencilOp(ie,cs,Bi),nt=ie,Et=cs,Vt=Bi)},setLocked:function(ie){k=ie},setClear:function(ie){ue!==ie&&(i.clearStencil(ie),ue=ie)},reset:function(){k=!1,ct=null,ut=null,yt=null,st=null,nt=null,Et=null,Vt=null,ue=null}}}const o=new e,r=new n,a=new s,c=new WeakMap,l=new WeakMap;let f={},h={},u=new WeakMap,d=[],m=null,g=!1,x=null,p=null,_=null,v=null,b=null,y=null,M=null,T=new Pt(0,0,0),A=0,S=!1,E=null,w=null,P=null,U=null,B=null;const H=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let L=!1,N=0;const I=i.getParameter(i.VERSION);I.indexOf("WebGL")!==-1?(N=parseFloat(/^WebGL (\d)/.exec(I)[1]),L=N>=1):I.indexOf("OpenGL ES")!==-1&&(N=parseFloat(/^OpenGL ES (\d)/.exec(I)[1]),L=N>=2);let O=null,W={};const Y=i.getParameter(i.SCISSOR_BOX),et=i.getParameter(i.VIEWPORT),z=new Te().fromArray(Y),q=new Te().fromArray(et);function rt(k,ct,ut,yt){const st=new Uint8Array(4),nt=i.createTexture();i.bindTexture(k,nt),i.texParameteri(k,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(k,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Et=0;Et<ut;Et++)k===i.TEXTURE_3D||k===i.TEXTURE_2D_ARRAY?i.texImage3D(ct,0,i.RGBA,1,1,yt,0,i.RGBA,i.UNSIGNED_BYTE,st):i.texImage2D(ct+Et,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,st);return nt}const j={};j[i.TEXTURE_2D]=rt(i.TEXTURE_2D,i.TEXTURE_2D,1),j[i.TEXTURE_CUBE_MAP]=rt(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),j[i.TEXTURE_2D_ARRAY]=rt(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),j[i.TEXTURE_3D]=rt(i.TEXTURE_3D,i.TEXTURE_3D,1,1),o.setClear(0,0,0,1),r.setClear(1),a.setClear(0),J(i.DEPTH_TEST),r.setFunc(Gr),Tt(!1),lt(Gu),J(i.CULL_FACE),$t(io);function J(k){f[k]!==!0&&(i.enable(k),f[k]=!0)}function ft(k){f[k]!==!1&&(i.disable(k),f[k]=!1)}function gt(k,ct){return h[k]!==ct?(i.bindFramebuffer(k,ct),h[k]=ct,k===i.DRAW_FRAMEBUFFER&&(h[i.FRAMEBUFFER]=ct),k===i.FRAMEBUFFER&&(h[i.DRAW_FRAMEBUFFER]=ct),!0):!1}function _t(k,ct){let ut=d,yt=!1;if(k){ut=u.get(ct),ut===void 0&&(ut=[],u.set(ct,ut));const st=k.textures;if(ut.length!==st.length||ut[0]!==i.COLOR_ATTACHMENT0){for(let nt=0,Et=st.length;nt<Et;nt++)ut[nt]=i.COLOR_ATTACHMENT0+nt;ut.length=st.length,yt=!0}}else ut[0]!==i.BACK&&(ut[0]=i.BACK,yt=!0);yt&&i.drawBuffers(ut)}function It(k){return m!==k?(i.useProgram(k),m=k,!0):!1}const te={[wo]:i.FUNC_ADD,[t2]:i.FUNC_SUBTRACT,[e2]:i.FUNC_REVERSE_SUBTRACT};te[n2]=i.MIN,te[i2]=i.MAX;const F={[s2]:i.ZERO,[o2]:i.ONE,[r2]:i.SRC_COLOR,[Vf]:i.SRC_ALPHA,[u2]:i.SRC_ALPHA_SATURATE,[f2]:i.DST_COLOR,[c2]:i.DST_ALPHA,[a2]:i.ONE_MINUS_SRC_COLOR,[Gf]:i.ONE_MINUS_SRC_ALPHA,[h2]:i.ONE_MINUS_DST_COLOR,[l2]:i.ONE_MINUS_DST_ALPHA,[d2]:i.CONSTANT_COLOR,[p2]:i.ONE_MINUS_CONSTANT_COLOR,[m2]:i.CONSTANT_ALPHA,[x2]:i.ONE_MINUS_CONSTANT_ALPHA};function $t(k,ct,ut,yt,st,nt,Et,Vt,ue,ie){if(k===io){g===!0&&(ft(i.BLEND),g=!1);return}if(g===!1&&(J(i.BLEND),g=!0),k!==Qp){if(k!==x||ie!==S){if((p!==wo||b!==wo)&&(i.blendEquation(i.FUNC_ADD),p=wo,b=wo),ie)switch(k){case Lr:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Da:i.blendFunc(i.ONE,i.ONE);break;case Wu:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Xu:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:console.error("THREE.WebGLState: Invalid blending: ",k);break}else switch(k){case Lr:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Da:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case Wu:console.error("THREE.WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Xu:console.error("THREE.WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:console.error("THREE.WebGLState: Invalid blending: ",k);break}_=null,v=null,y=null,M=null,T.set(0,0,0),A=0,x=k,S=ie}return}st=st||ct,nt=nt||ut,Et=Et||yt,(ct!==p||st!==b)&&(i.blendEquationSeparate(te[ct],te[st]),p=ct,b=st),(ut!==_||yt!==v||nt!==y||Et!==M)&&(i.blendFuncSeparate(F[ut],F[yt],F[nt],F[Et]),_=ut,v=yt,y=nt,M=Et),(Vt.equals(T)===!1||ue!==A)&&(i.blendColor(Vt.r,Vt.g,Vt.b,ue),T.copy(Vt),A=ue),x=k,S=!1}function Lt(k,ct){k.side===bs?ft(i.CULL_FACE):J(i.CULL_FACE);let ut=k.side===Mn;ct&&(ut=!ut),Tt(ut),k.blending===Lr&&k.transparent===!1?$t(io):$t(k.blending,k.blendEquation,k.blendSrc,k.blendDst,k.blendEquationAlpha,k.blendSrcAlpha,k.blendDstAlpha,k.blendColor,k.blendAlpha,k.premultipliedAlpha),r.setFunc(k.depthFunc),r.setTest(k.depthTest),r.setMask(k.depthWrite),o.setMask(k.colorWrite);const yt=k.stencilWrite;a.setTest(yt),yt&&(a.setMask(k.stencilWriteMask),a.setFunc(k.stencilFunc,k.stencilRef,k.stencilFuncMask),a.setOp(k.stencilFail,k.stencilZFail,k.stencilZPass)),bt(k.polygonOffset,k.polygonOffsetFactor,k.polygonOffsetUnits),k.alphaToCoverage===!0?J(i.SAMPLE_ALPHA_TO_COVERAGE):ft(i.SAMPLE_ALPHA_TO_COVERAGE)}function Tt(k){E!==k&&(k?i.frontFace(i.CW):i.frontFace(i.CCW),E=k)}function lt(k){k!==Zp?(J(i.CULL_FACE),k!==w&&(k===Gu?i.cullFace(i.BACK):k===Jp?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):ft(i.CULL_FACE),w=k}function Qt(k){k!==P&&(L&&i.lineWidth(k),P=k)}function bt(k,ct,ut){k?(J(i.POLYGON_OFFSET_FILL),(U!==ct||B!==ut)&&(i.polygonOffset(ct,ut),U=ct,B=ut)):ft(i.POLYGON_OFFSET_FILL)}function Ft(k){k?J(i.SCISSOR_TEST):ft(i.SCISSOR_TEST)}function Jt(k){k===void 0&&(k=i.TEXTURE0+H-1),O!==k&&(i.activeTexture(k),O=k)}function re(k,ct,ut){ut===void 0&&(O===null?ut=i.TEXTURE0+H-1:ut=O);let yt=W[ut];yt===void 0&&(yt={type:void 0,texture:void 0},W[ut]=yt),(yt.type!==k||yt.texture!==ct)&&(O!==ut&&(i.activeTexture(ut),O=ut),i.bindTexture(k,ct||j[k]),yt.type=k,yt.texture=ct)}function D(){const k=W[O];k!==void 0&&k.type!==void 0&&(i.bindTexture(k.type,null),k.type=void 0,k.texture=void 0)}function R(){try{i.compressedTexImage2D(...arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function X(){try{i.compressedTexImage3D(...arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function tt(){try{i.texSubImage2D(...arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function it(){try{i.texSubImage3D(...arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function Q(){try{i.compressedTexSubImage2D(...arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function wt(){try{i.compressedTexSubImage3D(...arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function ht(){try{i.texStorage2D(...arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function At(){try{i.texStorage3D(...arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function Rt(){try{i.texImage2D(...arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function at(){try{i.texImage3D(...arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function vt(k){z.equals(k)===!1&&(i.scissor(k.x,k.y,k.z,k.w),z.copy(k))}function Bt(k){q.equals(k)===!1&&(i.viewport(k.x,k.y,k.z,k.w),q.copy(k))}function Ct(k,ct){let ut=l.get(ct);ut===void 0&&(ut=new WeakMap,l.set(ct,ut));let yt=ut.get(k);yt===void 0&&(yt=i.getUniformBlockIndex(ct,k.name),ut.set(k,yt))}function mt(k,ct){const yt=l.get(ct).get(k);c.get(ct)!==yt&&(i.uniformBlockBinding(ct,yt,k.__bindingPointIndex),c.set(ct,yt))}function Gt(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),r.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),f={},O=null,W={},h={},u=new WeakMap,d=[],m=null,g=!1,x=null,p=null,_=null,v=null,b=null,y=null,M=null,T=new Pt(0,0,0),A=0,S=!1,E=null,w=null,P=null,U=null,B=null,z.set(0,0,i.canvas.width,i.canvas.height),q.set(0,0,i.canvas.width,i.canvas.height),o.reset(),r.reset(),a.reset()}return{buffers:{color:o,depth:r,stencil:a},enable:J,disable:ft,bindFramebuffer:gt,drawBuffers:_t,useProgram:It,setBlending:$t,setMaterial:Lt,setFlipSided:Tt,setCullFace:lt,setLineWidth:Qt,setPolygonOffset:bt,setScissorTest:Ft,activeTexture:Jt,bindTexture:re,unbindTexture:D,compressedTexImage2D:R,compressedTexImage3D:X,texImage2D:Rt,texImage3D:at,updateUBOMapping:Ct,uniformBlockBinding:mt,texStorage2D:ht,texStorage3D:At,texSubImage2D:tt,texSubImage3D:it,compressedTexSubImage2D:Q,compressedTexSubImage3D:wt,scissor:vt,viewport:Bt,reset:Gt}}function p5(i,t,e,n,s,o,r){const a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new qt,f=new WeakMap;let h;const u=new WeakMap;let d=!1;try{d=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(D,R){return d?new OffscreenCanvas(D,R):Jc("canvas")}function g(D,R,X){let tt=1;const it=re(D);if((it.width>X||it.height>X)&&(tt=X/Math.max(it.width,it.height)),tt<1)if(typeof HTMLImageElement<"u"&&D instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&D instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&D instanceof ImageBitmap||typeof VideoFrame<"u"&&D instanceof VideoFrame){const Q=Math.floor(tt*it.width),wt=Math.floor(tt*it.height);h===void 0&&(h=m(Q,wt));const ht=R?m(Q,wt):h;return ht.width=Q,ht.height=wt,ht.getContext("2d").drawImage(D,0,0,Q,wt),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+it.width+"x"+it.height+") to ("+Q+"x"+wt+")."),ht}else return"data"in D&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+it.width+"x"+it.height+")."),D;return D}function x(D){return D.generateMipmaps}function p(D){i.generateMipmap(D)}function _(D){return D.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:D.isWebGL3DRenderTarget?i.TEXTURE_3D:D.isWebGLArrayRenderTarget||D.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function v(D,R,X,tt,it=!1){if(D!==null){if(i[D]!==void 0)return i[D];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+D+"'")}let Q=R;if(R===i.RED&&(X===i.FLOAT&&(Q=i.R32F),X===i.HALF_FLOAT&&(Q=i.R16F),X===i.UNSIGNED_BYTE&&(Q=i.R8)),R===i.RED_INTEGER&&(X===i.UNSIGNED_BYTE&&(Q=i.R8UI),X===i.UNSIGNED_SHORT&&(Q=i.R16UI),X===i.UNSIGNED_INT&&(Q=i.R32UI),X===i.BYTE&&(Q=i.R8I),X===i.SHORT&&(Q=i.R16I),X===i.INT&&(Q=i.R32I)),R===i.RG&&(X===i.FLOAT&&(Q=i.RG32F),X===i.HALF_FLOAT&&(Q=i.RG16F),X===i.UNSIGNED_BYTE&&(Q=i.RG8)),R===i.RG_INTEGER&&(X===i.UNSIGNED_BYTE&&(Q=i.RG8UI),X===i.UNSIGNED_SHORT&&(Q=i.RG16UI),X===i.UNSIGNED_INT&&(Q=i.RG32UI),X===i.BYTE&&(Q=i.RG8I),X===i.SHORT&&(Q=i.RG16I),X===i.INT&&(Q=i.RG32I)),R===i.RGB_INTEGER&&(X===i.UNSIGNED_BYTE&&(Q=i.RGB8UI),X===i.UNSIGNED_SHORT&&(Q=i.RGB16UI),X===i.UNSIGNED_INT&&(Q=i.RGB32UI),X===i.BYTE&&(Q=i.RGB8I),X===i.SHORT&&(Q=i.RGB16I),X===i.INT&&(Q=i.RGB32I)),R===i.RGBA_INTEGER&&(X===i.UNSIGNED_BYTE&&(Q=i.RGBA8UI),X===i.UNSIGNED_SHORT&&(Q=i.RGBA16UI),X===i.UNSIGNED_INT&&(Q=i.RGBA32UI),X===i.BYTE&&(Q=i.RGBA8I),X===i.SHORT&&(Q=i.RGBA16I),X===i.INT&&(Q=i.RGBA32I)),R===i.RGB&&(X===i.UNSIGNED_INT_5_9_9_9_REV&&(Q=i.RGB9_E5),X===i.UNSIGNED_INT_10F_11F_11F_REV&&(Q=i.R11F_G11F_B10F)),R===i.RGBA){const wt=it?Kc:ne.getTransfer(tt);X===i.FLOAT&&(Q=i.RGBA32F),X===i.HALF_FLOAT&&(Q=i.RGBA16F),X===i.UNSIGNED_BYTE&&(Q=wt===ce?i.SRGB8_ALPHA8:i.RGBA8),X===i.UNSIGNED_SHORT_4_4_4_4&&(Q=i.RGBA4),X===i.UNSIGNED_SHORT_5_5_5_1&&(Q=i.RGB5_A1)}return(Q===i.R16F||Q===i.R32F||Q===i.RG16F||Q===i.RG32F||Q===i.RGBA16F||Q===i.RGBA32F)&&t.get("EXT_color_buffer_float"),Q}function b(D,R){let X;return D?R===null||R===Wo||R===La?X=i.DEPTH24_STENCIL8:R===Zi?X=i.DEPTH32F_STENCIL8:R===Ia&&(X=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):R===null||R===Wo||R===La?X=i.DEPTH_COMPONENT24:R===Zi?X=i.DEPTH_COMPONENT32F:R===Ia&&(X=i.DEPTH_COMPONENT16),X}function y(D,R){return x(D)===!0||D.isFramebufferTexture&&D.minFilter!==qn&&D.minFilter!==ci?Math.log2(Math.max(R.width,R.height))+1:D.mipmaps!==void 0&&D.mipmaps.length>0?D.mipmaps.length:D.isCompressedTexture&&Array.isArray(D.image)?R.mipmaps.length:1}function M(D){const R=D.target;R.removeEventListener("dispose",M),A(R),R.isVideoTexture&&f.delete(R)}function T(D){const R=D.target;R.removeEventListener("dispose",T),E(R)}function A(D){const R=n.get(D);if(R.__webglInit===void 0)return;const X=D.source,tt=u.get(X);if(tt){const it=tt[R.__cacheKey];it.usedTimes--,it.usedTimes===0&&S(D),Object.keys(tt).length===0&&u.delete(X)}n.remove(D)}function S(D){const R=n.get(D);i.deleteTexture(R.__webglTexture);const X=D.source,tt=u.get(X);delete tt[R.__cacheKey],r.memory.textures--}function E(D){const R=n.get(D);if(D.depthTexture&&(D.depthTexture.dispose(),n.remove(D.depthTexture)),D.isWebGLCubeRenderTarget)for(let tt=0;tt<6;tt++){if(Array.isArray(R.__webglFramebuffer[tt]))for(let it=0;it<R.__webglFramebuffer[tt].length;it++)i.deleteFramebuffer(R.__webglFramebuffer[tt][it]);else i.deleteFramebuffer(R.__webglFramebuffer[tt]);R.__webglDepthbuffer&&i.deleteRenderbuffer(R.__webglDepthbuffer[tt])}else{if(Array.isArray(R.__webglFramebuffer))for(let tt=0;tt<R.__webglFramebuffer.length;tt++)i.deleteFramebuffer(R.__webglFramebuffer[tt]);else i.deleteFramebuffer(R.__webglFramebuffer);if(R.__webglDepthbuffer&&i.deleteRenderbuffer(R.__webglDepthbuffer),R.__webglMultisampledFramebuffer&&i.deleteFramebuffer(R.__webglMultisampledFramebuffer),R.__webglColorRenderbuffer)for(let tt=0;tt<R.__webglColorRenderbuffer.length;tt++)R.__webglColorRenderbuffer[tt]&&i.deleteRenderbuffer(R.__webglColorRenderbuffer[tt]);R.__webglDepthRenderbuffer&&i.deleteRenderbuffer(R.__webglDepthRenderbuffer)}const X=D.textures;for(let tt=0,it=X.length;tt<it;tt++){const Q=n.get(X[tt]);Q.__webglTexture&&(i.deleteTexture(Q.__webglTexture),r.memory.textures--),n.remove(X[tt])}n.remove(D)}let w=0;function P(){w=0}function U(){const D=w;return D>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+D+" texture units while this GPU supports only "+s.maxTextures),w+=1,D}function B(D){const R=[];return R.push(D.wrapS),R.push(D.wrapT),R.push(D.wrapR||0),R.push(D.magFilter),R.push(D.minFilter),R.push(D.anisotropy),R.push(D.internalFormat),R.push(D.format),R.push(D.type),R.push(D.generateMipmaps),R.push(D.premultiplyAlpha),R.push(D.flipY),R.push(D.unpackAlignment),R.push(D.colorSpace),R.join()}function H(D,R){const X=n.get(D);if(D.isVideoTexture&&Ft(D),D.isRenderTargetTexture===!1&&D.isExternalTexture!==!0&&D.version>0&&X.__version!==D.version){const tt=D.image;if(tt===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(tt.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{j(X,D,R);return}}else D.isExternalTexture&&(X.__webglTexture=D.sourceTexture?D.sourceTexture:null);e.bindTexture(i.TEXTURE_2D,X.__webglTexture,i.TEXTURE0+R)}function L(D,R){const X=n.get(D);if(D.isRenderTargetTexture===!1&&D.version>0&&X.__version!==D.version){j(X,D,R);return}e.bindTexture(i.TEXTURE_2D_ARRAY,X.__webglTexture,i.TEXTURE0+R)}function N(D,R){const X=n.get(D);if(D.isRenderTargetTexture===!1&&D.version>0&&X.__version!==D.version){j(X,D,R);return}e.bindTexture(i.TEXTURE_3D,X.__webglTexture,i.TEXTURE0+R)}function I(D,R){const X=n.get(D);if(D.version>0&&X.__version!==D.version){J(X,D,R);return}e.bindTexture(i.TEXTURE_CUBE_MAP,X.__webglTexture,i.TEXTURE0+R)}const O={[Qf]:i.REPEAT,[Lo]:i.CLAMP_TO_EDGE,[th]:i.MIRRORED_REPEAT},W={[qn]:i.NEAREST,[A2]:i.NEAREST_MIPMAP_NEAREST,[sc]:i.NEAREST_MIPMAP_LINEAR,[ci]:i.LINEAR,[Nl]:i.LINEAR_MIPMAP_NEAREST,[Uo]:i.LINEAR_MIPMAP_LINEAR},Y={[P2]:i.NEVER,[F2]:i.ALWAYS,[D2]:i.LESS,[r1]:i.LEQUAL,[I2]:i.EQUAL,[z2]:i.GEQUAL,[L2]:i.GREATER,[U2]:i.NOTEQUAL};function et(D,R){if(R.type===Zi&&t.has("OES_texture_float_linear")===!1&&(R.magFilter===ci||R.magFilter===Nl||R.magFilter===sc||R.magFilter===Uo||R.minFilter===ci||R.minFilter===Nl||R.minFilter===sc||R.minFilter===Uo)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(D,i.TEXTURE_WRAP_S,O[R.wrapS]),i.texParameteri(D,i.TEXTURE_WRAP_T,O[R.wrapT]),(D===i.TEXTURE_3D||D===i.TEXTURE_2D_ARRAY)&&i.texParameteri(D,i.TEXTURE_WRAP_R,O[R.wrapR]),i.texParameteri(D,i.TEXTURE_MAG_FILTER,W[R.magFilter]),i.texParameteri(D,i.TEXTURE_MIN_FILTER,W[R.minFilter]),R.compareFunction&&(i.texParameteri(D,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(D,i.TEXTURE_COMPARE_FUNC,Y[R.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(R.magFilter===qn||R.minFilter!==sc&&R.minFilter!==Uo||R.type===Zi&&t.has("OES_texture_float_linear")===!1)return;if(R.anisotropy>1||n.get(R).__currentAnisotropy){const X=t.get("EXT_texture_filter_anisotropic");i.texParameterf(D,X.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(R.anisotropy,s.getMaxAnisotropy())),n.get(R).__currentAnisotropy=R.anisotropy}}}function z(D,R){let X=!1;D.__webglInit===void 0&&(D.__webglInit=!0,R.addEventListener("dispose",M));const tt=R.source;let it=u.get(tt);it===void 0&&(it={},u.set(tt,it));const Q=B(R);if(Q!==D.__cacheKey){it[Q]===void 0&&(it[Q]={texture:i.createTexture(),usedTimes:0},r.memory.textures++,X=!0),it[Q].usedTimes++;const wt=it[D.__cacheKey];wt!==void 0&&(it[D.__cacheKey].usedTimes--,wt.usedTimes===0&&S(R)),D.__cacheKey=Q,D.__webglTexture=it[Q].texture}return X}function q(D,R,X){return Math.floor(Math.floor(D/X)/R)}function rt(D,R,X,tt){const Q=D.updateRanges;if(Q.length===0)e.texSubImage2D(i.TEXTURE_2D,0,0,0,R.width,R.height,X,tt,R.data);else{Q.sort((at,vt)=>at.start-vt.start);let wt=0;for(let at=1;at<Q.length;at++){const vt=Q[wt],Bt=Q[at],Ct=vt.start+vt.count,mt=q(Bt.start,R.width,4),Gt=q(vt.start,R.width,4);Bt.start<=Ct+1&&mt===Gt&&q(Bt.start+Bt.count-1,R.width,4)===mt?vt.count=Math.max(vt.count,Bt.start+Bt.count-vt.start):(++wt,Q[wt]=Bt)}Q.length=wt+1;const ht=i.getParameter(i.UNPACK_ROW_LENGTH),At=i.getParameter(i.UNPACK_SKIP_PIXELS),Rt=i.getParameter(i.UNPACK_SKIP_ROWS);i.pixelStorei(i.UNPACK_ROW_LENGTH,R.width);for(let at=0,vt=Q.length;at<vt;at++){const Bt=Q[at],Ct=Math.floor(Bt.start/4),mt=Math.ceil(Bt.count/4),Gt=Ct%R.width,k=Math.floor(Ct/R.width),ct=mt,ut=1;i.pixelStorei(i.UNPACK_SKIP_PIXELS,Gt),i.pixelStorei(i.UNPACK_SKIP_ROWS,k),e.texSubImage2D(i.TEXTURE_2D,0,Gt,k,ct,ut,X,tt,R.data)}D.clearUpdateRanges(),i.pixelStorei(i.UNPACK_ROW_LENGTH,ht),i.pixelStorei(i.UNPACK_SKIP_PIXELS,At),i.pixelStorei(i.UNPACK_SKIP_ROWS,Rt)}}function j(D,R,X){let tt=i.TEXTURE_2D;(R.isDataArrayTexture||R.isCompressedArrayTexture)&&(tt=i.TEXTURE_2D_ARRAY),R.isData3DTexture&&(tt=i.TEXTURE_3D);const it=z(D,R),Q=R.source;e.bindTexture(tt,D.__webglTexture,i.TEXTURE0+X);const wt=n.get(Q);if(Q.version!==wt.__version||it===!0){e.activeTexture(i.TEXTURE0+X);const ht=ne.getPrimaries(ne.workingColorSpace),At=R.colorSpace===to?null:ne.getPrimaries(R.colorSpace),Rt=R.colorSpace===to||ht===At?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,R.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,R.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,R.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Rt);let at=g(R.image,!1,s.maxTextureSize);at=Jt(R,at);const vt=o.convert(R.format,R.colorSpace),Bt=o.convert(R.type);let Ct=v(R.internalFormat,vt,Bt,R.colorSpace,R.isVideoTexture);et(tt,R);let mt;const Gt=R.mipmaps,k=R.isVideoTexture!==!0,ct=wt.__version===void 0||it===!0,ut=Q.dataReady,yt=y(R,at);if(R.isDepthTexture)Ct=b(R.format===za,R.type),ct&&(k?e.texStorage2D(i.TEXTURE_2D,1,Ct,at.width,at.height):e.texImage2D(i.TEXTURE_2D,0,Ct,at.width,at.height,0,vt,Bt,null));else if(R.isDataTexture)if(Gt.length>0){k&&ct&&e.texStorage2D(i.TEXTURE_2D,yt,Ct,Gt[0].width,Gt[0].height);for(let st=0,nt=Gt.length;st<nt;st++)mt=Gt[st],k?ut&&e.texSubImage2D(i.TEXTURE_2D,st,0,0,mt.width,mt.height,vt,Bt,mt.data):e.texImage2D(i.TEXTURE_2D,st,Ct,mt.width,mt.height,0,vt,Bt,mt.data);R.generateMipmaps=!1}else k?(ct&&e.texStorage2D(i.TEXTURE_2D,yt,Ct,at.width,at.height),ut&&rt(R,at,vt,Bt)):e.texImage2D(i.TEXTURE_2D,0,Ct,at.width,at.height,0,vt,Bt,at.data);else if(R.isCompressedTexture)if(R.isCompressedArrayTexture){k&&ct&&e.texStorage3D(i.TEXTURE_2D_ARRAY,yt,Ct,Gt[0].width,Gt[0].height,at.depth);for(let st=0,nt=Gt.length;st<nt;st++)if(mt=Gt[st],R.format!==Ai)if(vt!==null)if(k){if(ut)if(R.layerUpdates.size>0){const Et=bd(mt.width,mt.height,R.format,R.type);for(const Vt of R.layerUpdates){const ue=mt.data.subarray(Vt*Et/mt.data.BYTES_PER_ELEMENT,(Vt+1)*Et/mt.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,st,0,0,Vt,mt.width,mt.height,1,vt,ue)}R.clearLayerUpdates()}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,st,0,0,0,mt.width,mt.height,at.depth,vt,mt.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,st,Ct,mt.width,mt.height,at.depth,0,mt.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else k?ut&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,st,0,0,0,mt.width,mt.height,at.depth,vt,Bt,mt.data):e.texImage3D(i.TEXTURE_2D_ARRAY,st,Ct,mt.width,mt.height,at.depth,0,vt,Bt,mt.data)}else{k&&ct&&e.texStorage2D(i.TEXTURE_2D,yt,Ct,Gt[0].width,Gt[0].height);for(let st=0,nt=Gt.length;st<nt;st++)mt=Gt[st],R.format!==Ai?vt!==null?k?ut&&e.compressedTexSubImage2D(i.TEXTURE_2D,st,0,0,mt.width,mt.height,vt,mt.data):e.compressedTexImage2D(i.TEXTURE_2D,st,Ct,mt.width,mt.height,0,mt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):k?ut&&e.texSubImage2D(i.TEXTURE_2D,st,0,0,mt.width,mt.height,vt,Bt,mt.data):e.texImage2D(i.TEXTURE_2D,st,Ct,mt.width,mt.height,0,vt,Bt,mt.data)}else if(R.isDataArrayTexture)if(k){if(ct&&e.texStorage3D(i.TEXTURE_2D_ARRAY,yt,Ct,at.width,at.height,at.depth),ut)if(R.layerUpdates.size>0){const st=bd(at.width,at.height,R.format,R.type);for(const nt of R.layerUpdates){const Et=at.data.subarray(nt*st/at.data.BYTES_PER_ELEMENT,(nt+1)*st/at.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,nt,at.width,at.height,1,vt,Bt,Et)}R.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,at.width,at.height,at.depth,vt,Bt,at.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,Ct,at.width,at.height,at.depth,0,vt,Bt,at.data);else if(R.isData3DTexture)k?(ct&&e.texStorage3D(i.TEXTURE_3D,yt,Ct,at.width,at.height,at.depth),ut&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,at.width,at.height,at.depth,vt,Bt,at.data)):e.texImage3D(i.TEXTURE_3D,0,Ct,at.width,at.height,at.depth,0,vt,Bt,at.data);else if(R.isFramebufferTexture){if(ct)if(k)e.texStorage2D(i.TEXTURE_2D,yt,Ct,at.width,at.height);else{let st=at.width,nt=at.height;for(let Et=0;Et<yt;Et++)e.texImage2D(i.TEXTURE_2D,Et,Ct,st,nt,0,vt,Bt,null),st>>=1,nt>>=1}}else if(Gt.length>0){if(k&&ct){const st=re(Gt[0]);e.texStorage2D(i.TEXTURE_2D,yt,Ct,st.width,st.height)}for(let st=0,nt=Gt.length;st<nt;st++)mt=Gt[st],k?ut&&e.texSubImage2D(i.TEXTURE_2D,st,0,0,vt,Bt,mt):e.texImage2D(i.TEXTURE_2D,st,Ct,vt,Bt,mt);R.generateMipmaps=!1}else if(k){if(ct){const st=re(at);e.texStorage2D(i.TEXTURE_2D,yt,Ct,st.width,st.height)}ut&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,vt,Bt,at)}else e.texImage2D(i.TEXTURE_2D,0,Ct,vt,Bt,at);x(R)&&p(tt),wt.__version=Q.version,R.onUpdate&&R.onUpdate(R)}D.__version=R.version}function J(D,R,X){if(R.image.length!==6)return;const tt=z(D,R),it=R.source;e.bindTexture(i.TEXTURE_CUBE_MAP,D.__webglTexture,i.TEXTURE0+X);const Q=n.get(it);if(it.version!==Q.__version||tt===!0){e.activeTexture(i.TEXTURE0+X);const wt=ne.getPrimaries(ne.workingColorSpace),ht=R.colorSpace===to?null:ne.getPrimaries(R.colorSpace),At=R.colorSpace===to||wt===ht?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,R.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,R.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,R.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,At);const Rt=R.isCompressedTexture||R.image[0].isCompressedTexture,at=R.image[0]&&R.image[0].isDataTexture,vt=[];for(let nt=0;nt<6;nt++)!Rt&&!at?vt[nt]=g(R.image[nt],!0,s.maxCubemapSize):vt[nt]=at?R.image[nt].image:R.image[nt],vt[nt]=Jt(R,vt[nt]);const Bt=vt[0],Ct=o.convert(R.format,R.colorSpace),mt=o.convert(R.type),Gt=v(R.internalFormat,Ct,mt,R.colorSpace),k=R.isVideoTexture!==!0,ct=Q.__version===void 0||tt===!0,ut=it.dataReady;let yt=y(R,Bt);et(i.TEXTURE_CUBE_MAP,R);let st;if(Rt){k&&ct&&e.texStorage2D(i.TEXTURE_CUBE_MAP,yt,Gt,Bt.width,Bt.height);for(let nt=0;nt<6;nt++){st=vt[nt].mipmaps;for(let Et=0;Et<st.length;Et++){const Vt=st[Et];R.format!==Ai?Ct!==null?k?ut&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+nt,Et,0,0,Vt.width,Vt.height,Ct,Vt.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+nt,Et,Gt,Vt.width,Vt.height,0,Vt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):k?ut&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+nt,Et,0,0,Vt.width,Vt.height,Ct,mt,Vt.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+nt,Et,Gt,Vt.width,Vt.height,0,Ct,mt,Vt.data)}}}else{if(st=R.mipmaps,k&&ct){st.length>0&&yt++;const nt=re(vt[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,yt,Gt,nt.width,nt.height)}for(let nt=0;nt<6;nt++)if(at){k?ut&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+nt,0,0,0,vt[nt].width,vt[nt].height,Ct,mt,vt[nt].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+nt,0,Gt,vt[nt].width,vt[nt].height,0,Ct,mt,vt[nt].data);for(let Et=0;Et<st.length;Et++){const ue=st[Et].image[nt].image;k?ut&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+nt,Et+1,0,0,ue.width,ue.height,Ct,mt,ue.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+nt,Et+1,Gt,ue.width,ue.height,0,Ct,mt,ue.data)}}else{k?ut&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+nt,0,0,0,Ct,mt,vt[nt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+nt,0,Gt,Ct,mt,vt[nt]);for(let Et=0;Et<st.length;Et++){const Vt=st[Et];k?ut&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+nt,Et+1,0,0,Ct,mt,Vt.image[nt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+nt,Et+1,Gt,Ct,mt,Vt.image[nt])}}}x(R)&&p(i.TEXTURE_CUBE_MAP),Q.__version=it.version,R.onUpdate&&R.onUpdate(R)}D.__version=R.version}function ft(D,R,X,tt,it,Q){const wt=o.convert(X.format,X.colorSpace),ht=o.convert(X.type),At=v(X.internalFormat,wt,ht,X.colorSpace),Rt=n.get(R),at=n.get(X);if(at.__renderTarget=R,!Rt.__hasExternalTextures){const vt=Math.max(1,R.width>>Q),Bt=Math.max(1,R.height>>Q);it===i.TEXTURE_3D||it===i.TEXTURE_2D_ARRAY?e.texImage3D(it,Q,At,vt,Bt,R.depth,0,wt,ht,null):e.texImage2D(it,Q,At,vt,Bt,0,wt,ht,null)}e.bindFramebuffer(i.FRAMEBUFFER,D),bt(R)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,tt,it,at.__webglTexture,0,Qt(R)):(it===i.TEXTURE_2D||it>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&it<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,tt,it,at.__webglTexture,Q),e.bindFramebuffer(i.FRAMEBUFFER,null)}function gt(D,R,X){if(i.bindRenderbuffer(i.RENDERBUFFER,D),R.depthBuffer){const tt=R.depthTexture,it=tt&&tt.isDepthTexture?tt.type:null,Q=b(R.stencilBuffer,it),wt=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ht=Qt(R);bt(R)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,ht,Q,R.width,R.height):X?i.renderbufferStorageMultisample(i.RENDERBUFFER,ht,Q,R.width,R.height):i.renderbufferStorage(i.RENDERBUFFER,Q,R.width,R.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,wt,i.RENDERBUFFER,D)}else{const tt=R.textures;for(let it=0;it<tt.length;it++){const Q=tt[it],wt=o.convert(Q.format,Q.colorSpace),ht=o.convert(Q.type),At=v(Q.internalFormat,wt,ht,Q.colorSpace),Rt=Qt(R);X&&bt(R)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,Rt,At,R.width,R.height):bt(R)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Rt,At,R.width,R.height):i.renderbufferStorage(i.RENDERBUFFER,At,R.width,R.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function _t(D,R){if(R&&R.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(i.FRAMEBUFFER,D),!(R.depthTexture&&R.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const tt=n.get(R.depthTexture);tt.__renderTarget=R,(!tt.__webglTexture||R.depthTexture.image.width!==R.width||R.depthTexture.image.height!==R.height)&&(R.depthTexture.image.width=R.width,R.depthTexture.image.height=R.height,R.depthTexture.needsUpdate=!0),H(R.depthTexture,0);const it=tt.__webglTexture,Q=Qt(R);if(R.depthTexture.format===Ua)bt(R)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,it,0,Q):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,it,0);else if(R.depthTexture.format===za)bt(R)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,it,0,Q):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,it,0);else throw new Error("Unknown depthTexture format")}function It(D){const R=n.get(D),X=D.isWebGLCubeRenderTarget===!0;if(R.__boundDepthTexture!==D.depthTexture){const tt=D.depthTexture;if(R.__depthDisposeCallback&&R.__depthDisposeCallback(),tt){const it=()=>{delete R.__boundDepthTexture,delete R.__depthDisposeCallback,tt.removeEventListener("dispose",it)};tt.addEventListener("dispose",it),R.__depthDisposeCallback=it}R.__boundDepthTexture=tt}if(D.depthTexture&&!R.__autoAllocateDepthBuffer){if(X)throw new Error("target.depthTexture not supported in Cube render targets");const tt=D.texture.mipmaps;tt&&tt.length>0?_t(R.__webglFramebuffer[0],D):_t(R.__webglFramebuffer,D)}else if(X){R.__webglDepthbuffer=[];for(let tt=0;tt<6;tt++)if(e.bindFramebuffer(i.FRAMEBUFFER,R.__webglFramebuffer[tt]),R.__webglDepthbuffer[tt]===void 0)R.__webglDepthbuffer[tt]=i.createRenderbuffer(),gt(R.__webglDepthbuffer[tt],D,!1);else{const it=D.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Q=R.__webglDepthbuffer[tt];i.bindRenderbuffer(i.RENDERBUFFER,Q),i.framebufferRenderbuffer(i.FRAMEBUFFER,it,i.RENDERBUFFER,Q)}}else{const tt=D.texture.mipmaps;if(tt&&tt.length>0?e.bindFramebuffer(i.FRAMEBUFFER,R.__webglFramebuffer[0]):e.bindFramebuffer(i.FRAMEBUFFER,R.__webglFramebuffer),R.__webglDepthbuffer===void 0)R.__webglDepthbuffer=i.createRenderbuffer(),gt(R.__webglDepthbuffer,D,!1);else{const it=D.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Q=R.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,Q),i.framebufferRenderbuffer(i.FRAMEBUFFER,it,i.RENDERBUFFER,Q)}}e.bindFramebuffer(i.FRAMEBUFFER,null)}function te(D,R,X){const tt=n.get(D);R!==void 0&&ft(tt.__webglFramebuffer,D,D.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),X!==void 0&&It(D)}function F(D){const R=D.texture,X=n.get(D),tt=n.get(R);D.addEventListener("dispose",T);const it=D.textures,Q=D.isWebGLCubeRenderTarget===!0,wt=it.length>1;if(wt||(tt.__webglTexture===void 0&&(tt.__webglTexture=i.createTexture()),tt.__version=R.version,r.memory.textures++),Q){X.__webglFramebuffer=[];for(let ht=0;ht<6;ht++)if(R.mipmaps&&R.mipmaps.length>0){X.__webglFramebuffer[ht]=[];for(let At=0;At<R.mipmaps.length;At++)X.__webglFramebuffer[ht][At]=i.createFramebuffer()}else X.__webglFramebuffer[ht]=i.createFramebuffer()}else{if(R.mipmaps&&R.mipmaps.length>0){X.__webglFramebuffer=[];for(let ht=0;ht<R.mipmaps.length;ht++)X.__webglFramebuffer[ht]=i.createFramebuffer()}else X.__webglFramebuffer=i.createFramebuffer();if(wt)for(let ht=0,At=it.length;ht<At;ht++){const Rt=n.get(it[ht]);Rt.__webglTexture===void 0&&(Rt.__webglTexture=i.createTexture(),r.memory.textures++)}if(D.samples>0&&bt(D)===!1){X.__webglMultisampledFramebuffer=i.createFramebuffer(),X.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,X.__webglMultisampledFramebuffer);for(let ht=0;ht<it.length;ht++){const At=it[ht];X.__webglColorRenderbuffer[ht]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,X.__webglColorRenderbuffer[ht]);const Rt=o.convert(At.format,At.colorSpace),at=o.convert(At.type),vt=v(At.internalFormat,Rt,at,At.colorSpace,D.isXRRenderTarget===!0),Bt=Qt(D);i.renderbufferStorageMultisample(i.RENDERBUFFER,Bt,vt,D.width,D.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ht,i.RENDERBUFFER,X.__webglColorRenderbuffer[ht])}i.bindRenderbuffer(i.RENDERBUFFER,null),D.depthBuffer&&(X.__webglDepthRenderbuffer=i.createRenderbuffer(),gt(X.__webglDepthRenderbuffer,D,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(Q){e.bindTexture(i.TEXTURE_CUBE_MAP,tt.__webglTexture),et(i.TEXTURE_CUBE_MAP,R);for(let ht=0;ht<6;ht++)if(R.mipmaps&&R.mipmaps.length>0)for(let At=0;At<R.mipmaps.length;At++)ft(X.__webglFramebuffer[ht][At],D,R,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ht,At);else ft(X.__webglFramebuffer[ht],D,R,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ht,0);x(R)&&p(i.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(wt){for(let ht=0,At=it.length;ht<At;ht++){const Rt=it[ht],at=n.get(Rt);let vt=i.TEXTURE_2D;(D.isWebGL3DRenderTarget||D.isWebGLArrayRenderTarget)&&(vt=D.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(vt,at.__webglTexture),et(vt,Rt),ft(X.__webglFramebuffer,D,Rt,i.COLOR_ATTACHMENT0+ht,vt,0),x(Rt)&&p(vt)}e.unbindTexture()}else{let ht=i.TEXTURE_2D;if((D.isWebGL3DRenderTarget||D.isWebGLArrayRenderTarget)&&(ht=D.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(ht,tt.__webglTexture),et(ht,R),R.mipmaps&&R.mipmaps.length>0)for(let At=0;At<R.mipmaps.length;At++)ft(X.__webglFramebuffer[At],D,R,i.COLOR_ATTACHMENT0,ht,At);else ft(X.__webglFramebuffer,D,R,i.COLOR_ATTACHMENT0,ht,0);x(R)&&p(ht),e.unbindTexture()}D.depthBuffer&&It(D)}function $t(D){const R=D.textures;for(let X=0,tt=R.length;X<tt;X++){const it=R[X];if(x(it)){const Q=_(D),wt=n.get(it).__webglTexture;e.bindTexture(Q,wt),p(Q),e.unbindTexture()}}}const Lt=[],Tt=[];function lt(D){if(D.samples>0){if(bt(D)===!1){const R=D.textures,X=D.width,tt=D.height;let it=i.COLOR_BUFFER_BIT;const Q=D.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,wt=n.get(D),ht=R.length>1;if(ht)for(let Rt=0;Rt<R.length;Rt++)e.bindFramebuffer(i.FRAMEBUFFER,wt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Rt,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,wt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Rt,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,wt.__webglMultisampledFramebuffer);const At=D.texture.mipmaps;At&&At.length>0?e.bindFramebuffer(i.DRAW_FRAMEBUFFER,wt.__webglFramebuffer[0]):e.bindFramebuffer(i.DRAW_FRAMEBUFFER,wt.__webglFramebuffer);for(let Rt=0;Rt<R.length;Rt++){if(D.resolveDepthBuffer&&(D.depthBuffer&&(it|=i.DEPTH_BUFFER_BIT),D.stencilBuffer&&D.resolveStencilBuffer&&(it|=i.STENCIL_BUFFER_BIT)),ht){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,wt.__webglColorRenderbuffer[Rt]);const at=n.get(R[Rt]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,at,0)}i.blitFramebuffer(0,0,X,tt,0,0,X,tt,it,i.NEAREST),c===!0&&(Lt.length=0,Tt.length=0,Lt.push(i.COLOR_ATTACHMENT0+Rt),D.depthBuffer&&D.resolveDepthBuffer===!1&&(Lt.push(Q),Tt.push(Q),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,Tt)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Lt))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),ht)for(let Rt=0;Rt<R.length;Rt++){e.bindFramebuffer(i.FRAMEBUFFER,wt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Rt,i.RENDERBUFFER,wt.__webglColorRenderbuffer[Rt]);const at=n.get(R[Rt]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,wt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Rt,i.TEXTURE_2D,at,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,wt.__webglMultisampledFramebuffer)}else if(D.depthBuffer&&D.resolveDepthBuffer===!1&&c){const R=D.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[R])}}}function Qt(D){return Math.min(s.maxSamples,D.samples)}function bt(D){const R=n.get(D);return D.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&R.__useRenderToTexture!==!1}function Ft(D){const R=r.render.frame;f.get(D)!==R&&(f.set(D,R),D.update())}function Jt(D,R){const X=D.colorSpace,tt=D.format,it=D.type;return D.isCompressedTexture===!0||D.isVideoTexture===!0||X!==qr&&X!==to&&(ne.getTransfer(X)===ce?(tt!==Ai||it!==is)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",X)),R}function re(D){return typeof HTMLImageElement<"u"&&D instanceof HTMLImageElement?(l.width=D.naturalWidth||D.width,l.height=D.naturalHeight||D.height):typeof VideoFrame<"u"&&D instanceof VideoFrame?(l.width=D.displayWidth,l.height=D.displayHeight):(l.width=D.width,l.height=D.height),l}this.allocateTextureUnit=U,this.resetTextureUnits=P,this.setTexture2D=H,this.setTexture2DArray=L,this.setTexture3D=N,this.setTextureCube=I,this.rebindTextures=te,this.setupRenderTarget=F,this.updateRenderTargetMipmap=$t,this.updateMultisampleRenderTarget=lt,this.setupDepthRenderbuffer=It,this.setupFrameBufferTexture=ft,this.useMultisampledRTT=bt}function m5(i,t){function e(n,s=to){let o;const r=ne.getTransfer(s);if(n===is)return i.UNSIGNED_BYTE;if(n===su)return i.UNSIGNED_SHORT_4_4_4_4;if(n===ou)return i.UNSIGNED_SHORT_5_5_5_1;if(n===t1)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===e1)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===J0)return i.BYTE;if(n===Q0)return i.SHORT;if(n===Ia)return i.UNSIGNED_SHORT;if(n===iu)return i.INT;if(n===Wo)return i.UNSIGNED_INT;if(n===Zi)return i.FLOAT;if(n===ja)return i.HALF_FLOAT;if(n===n1)return i.ALPHA;if(n===i1)return i.RGB;if(n===Ai)return i.RGBA;if(n===Ua)return i.DEPTH_COMPONENT;if(n===za)return i.DEPTH_STENCIL;if(n===ru)return i.RED;if(n===au)return i.RED_INTEGER;if(n===s1)return i.RG;if(n===cu)return i.RG_INTEGER;if(n===lu)return i.RGBA_INTEGER;if(n===Hc||n===Vc||n===Gc||n===Wc)if(r===ce)if(o=t.get("WEBGL_compressed_texture_s3tc_srgb"),o!==null){if(n===Hc)return o.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Vc)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Gc)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Wc)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(o=t.get("WEBGL_compressed_texture_s3tc"),o!==null){if(n===Hc)return o.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Vc)return o.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Gc)return o.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Wc)return o.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===eh||n===nh||n===ih||n===sh)if(o=t.get("WEBGL_compressed_texture_pvrtc"),o!==null){if(n===eh)return o.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===nh)return o.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===ih)return o.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===sh)return o.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===oh||n===rh||n===ah)if(o=t.get("WEBGL_compressed_texture_etc"),o!==null){if(n===oh||n===rh)return r===ce?o.COMPRESSED_SRGB8_ETC2:o.COMPRESSED_RGB8_ETC2;if(n===ah)return r===ce?o.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:o.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===ch||n===lh||n===fh||n===hh||n===uh||n===dh||n===ph||n===mh||n===xh||n===gh||n===_h||n===vh||n===bh||n===Mh)if(o=t.get("WEBGL_compressed_texture_astc"),o!==null){if(n===ch)return r===ce?o.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:o.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===lh)return r===ce?o.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:o.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===fh)return r===ce?o.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:o.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===hh)return r===ce?o.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:o.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===uh)return r===ce?o.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:o.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===dh)return r===ce?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:o.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===ph)return r===ce?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:o.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===mh)return r===ce?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:o.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===xh)return r===ce?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:o.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===gh)return r===ce?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:o.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===_h)return r===ce?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:o.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===vh)return r===ce?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:o.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===bh)return r===ce?o.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:o.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Mh)return r===ce?o.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:o.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===yh||n===Sh||n===Eh)if(o=t.get("EXT_texture_compression_bptc"),o!==null){if(n===yh)return r===ce?o.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:o.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Sh)return o.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Eh)return o.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Th||n===Ah||n===Rh||n===Ch)if(o=t.get("EXT_texture_compression_rgtc"),o!==null){if(n===Th)return o.COMPRESSED_RED_RGTC1_EXT;if(n===Ah)return o.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Rh)return o.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Ch)return o.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===La?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}const x5=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,g5=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class _5{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){const n=new v1(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){const e=t.cameras[0].viewport,n=new an({vertexShader:x5,fragmentShader:g5,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Ke(new Zo(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class v5 extends Jr{constructor(t,e){super();const n=this;let s=null,o=1,r=null,a="local-floor",c=1,l=null,f=null,h=null,u=null,d=null,m=null;const g=typeof XRWebGLBinding<"u",x=new _5,p={},_=e.getContextAttributes();let v=null,b=null;const y=[],M=[],T=new qt;let A=null;const S=new Dn;S.viewport=new Te;const E=new Dn;E.viewport=new Te;const w=[S,E],P=new km;let U=null,B=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(j){let J=y[j];return J===void 0&&(J=new of,y[j]=J),J.getTargetRaySpace()},this.getControllerGrip=function(j){let J=y[j];return J===void 0&&(J=new of,y[j]=J),J.getGripSpace()},this.getHand=function(j){let J=y[j];return J===void 0&&(J=new of,y[j]=J),J.getHandSpace()};function H(j){const J=M.indexOf(j.inputSource);if(J===-1)return;const ft=y[J];ft!==void 0&&(ft.update(j.inputSource,j.frame,l||r),ft.dispatchEvent({type:j.type,data:j.inputSource}))}function L(){s.removeEventListener("select",H),s.removeEventListener("selectstart",H),s.removeEventListener("selectend",H),s.removeEventListener("squeeze",H),s.removeEventListener("squeezestart",H),s.removeEventListener("squeezeend",H),s.removeEventListener("end",L),s.removeEventListener("inputsourceschange",N);for(let j=0;j<y.length;j++){const J=M[j];J!==null&&(M[j]=null,y[j].disconnect(J))}U=null,B=null,x.reset();for(const j in p)delete p[j];t.setRenderTarget(v),d=null,u=null,h=null,s=null,b=null,rt.stop(),n.isPresenting=!1,t.setPixelRatio(A),t.setSize(T.width,T.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(j){o=j,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(j){a=j,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||r},this.setReferenceSpace=function(j){l=j},this.getBaseLayer=function(){return u!==null?u:d},this.getBinding=function(){return h===null&&g&&(h=new XRWebGLBinding(s,e)),h},this.getFrame=function(){return m},this.getSession=function(){return s},this.setSession=async function(j){if(s=j,s!==null){if(v=t.getRenderTarget(),s.addEventListener("select",H),s.addEventListener("selectstart",H),s.addEventListener("selectend",H),s.addEventListener("squeeze",H),s.addEventListener("squeezestart",H),s.addEventListener("squeezeend",H),s.addEventListener("end",L),s.addEventListener("inputsourceschange",N),_.xrCompatible!==!0&&await e.makeXRCompatible(),A=t.getPixelRatio(),t.getSize(T),g&&"createProjectionLayer"in XRWebGLBinding.prototype){let ft=null,gt=null,_t=null;_.depth&&(_t=_.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,ft=_.stencil?za:Ua,gt=_.stencil?La:Wo);const It={colorFormat:e.RGBA8,depthFormat:_t,scaleFactor:o};h=this.getBinding(),u=h.createProjectionLayer(It),s.updateRenderState({layers:[u]}),t.setPixelRatio(1),t.setSize(u.textureWidth,u.textureHeight,!1),b=new Fi(u.textureWidth,u.textureHeight,{format:Ai,type:is,depthTexture:new ml(u.textureWidth,u.textureHeight,gt,void 0,void 0,void 0,void 0,void 0,void 0,ft),stencilBuffer:_.stencil,colorSpace:t.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1})}else{const ft={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:o};d=new XRWebGLLayer(s,e,ft),s.updateRenderState({baseLayer:d}),t.setPixelRatio(1),t.setSize(d.framebufferWidth,d.framebufferHeight,!1),b=new Fi(d.framebufferWidth,d.framebufferHeight,{format:Ai,type:is,colorSpace:t.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1})}b.isXRRenderTarget=!0,this.setFoveation(c),l=null,r=await s.requestReferenceSpace(a),rt.setContext(s),rt.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return x.getDepthTexture()};function N(j){for(let J=0;J<j.removed.length;J++){const ft=j.removed[J],gt=M.indexOf(ft);gt>=0&&(M[gt]=null,y[gt].disconnect(ft))}for(let J=0;J<j.added.length;J++){const ft=j.added[J];let gt=M.indexOf(ft);if(gt===-1){for(let It=0;It<y.length;It++)if(It>=M.length){M.push(ft),gt=It;break}else if(M[It]===null){M[It]=ft,gt=It;break}if(gt===-1)break}const _t=y[gt];_t&&_t.connect(ft)}}const I=new $,O=new $;function W(j,J,ft){I.setFromMatrixPosition(J.matrixWorld),O.setFromMatrixPosition(ft.matrixWorld);const gt=I.distanceTo(O),_t=J.projectionMatrix.elements,It=ft.projectionMatrix.elements,te=_t[14]/(_t[10]-1),F=_t[14]/(_t[10]+1),$t=(_t[9]+1)/_t[5],Lt=(_t[9]-1)/_t[5],Tt=(_t[8]-1)/_t[0],lt=(It[8]+1)/It[0],Qt=te*Tt,bt=te*lt,Ft=gt/(-Tt+lt),Jt=Ft*-Tt;if(J.matrixWorld.decompose(j.position,j.quaternion,j.scale),j.translateX(Jt),j.translateZ(Ft),j.matrixWorld.compose(j.position,j.quaternion,j.scale),j.matrixWorldInverse.copy(j.matrixWorld).invert(),_t[10]===-1)j.projectionMatrix.copy(J.projectionMatrix),j.projectionMatrixInverse.copy(J.projectionMatrixInverse);else{const re=te+Ft,D=F+Ft,R=Qt-Jt,X=bt+(gt-Jt),tt=$t*F/D*re,it=Lt*F/D*re;j.projectionMatrix.makePerspective(R,X,tt,it,re,D),j.projectionMatrixInverse.copy(j.projectionMatrix).invert()}}function Y(j,J){J===null?j.matrixWorld.copy(j.matrix):j.matrixWorld.multiplyMatrices(J.matrixWorld,j.matrix),j.matrixWorldInverse.copy(j.matrixWorld).invert()}this.updateCamera=function(j){if(s===null)return;let J=j.near,ft=j.far;x.texture!==null&&(x.depthNear>0&&(J=x.depthNear),x.depthFar>0&&(ft=x.depthFar)),P.near=E.near=S.near=J,P.far=E.far=S.far=ft,(U!==P.near||B!==P.far)&&(s.updateRenderState({depthNear:P.near,depthFar:P.far}),U=P.near,B=P.far),P.layers.mask=j.layers.mask|6,S.layers.mask=P.layers.mask&3,E.layers.mask=P.layers.mask&5;const gt=j.parent,_t=P.cameras;Y(P,gt);for(let It=0;It<_t.length;It++)Y(_t[It],gt);_t.length===2?W(P,S,E):P.projectionMatrix.copy(S.projectionMatrix),et(j,P,gt)};function et(j,J,ft){ft===null?j.matrix.copy(J.matrixWorld):(j.matrix.copy(ft.matrixWorld),j.matrix.invert(),j.matrix.multiply(J.matrixWorld)),j.matrix.decompose(j.position,j.quaternion,j.scale),j.updateMatrixWorld(!0),j.projectionMatrix.copy(J.projectionMatrix),j.projectionMatrixInverse.copy(J.projectionMatrixInverse),j.isPerspectiveCamera&&(j.fov=Fa*2*Math.atan(1/j.projectionMatrix.elements[5]),j.zoom=1)}this.getCamera=function(){return P},this.getFoveation=function(){if(!(u===null&&d===null))return c},this.setFoveation=function(j){c=j,u!==null&&(u.fixedFoveation=j),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=j)},this.hasDepthSensing=function(){return x.texture!==null},this.getDepthSensingMesh=function(){return x.getMesh(P)},this.getCameraTexture=function(j){return p[j]};let z=null;function q(j,J){if(f=J.getViewerPose(l||r),m=J,f!==null){const ft=f.views;d!==null&&(t.setRenderTargetFramebuffer(b,d.framebuffer),t.setRenderTarget(b));let gt=!1;ft.length!==P.cameras.length&&(P.cameras.length=0,gt=!0);for(let F=0;F<ft.length;F++){const $t=ft[F];let Lt=null;if(d!==null)Lt=d.getViewport($t);else{const lt=h.getViewSubImage(u,$t);Lt=lt.viewport,F===0&&(t.setRenderTargetTextures(b,lt.colorTexture,lt.depthStencilTexture),t.setRenderTarget(b))}let Tt=w[F];Tt===void 0&&(Tt=new Dn,Tt.layers.enable(F),Tt.viewport=new Te,w[F]=Tt),Tt.matrix.fromArray($t.transform.matrix),Tt.matrix.decompose(Tt.position,Tt.quaternion,Tt.scale),Tt.projectionMatrix.fromArray($t.projectionMatrix),Tt.projectionMatrixInverse.copy(Tt.projectionMatrix).invert(),Tt.viewport.set(Lt.x,Lt.y,Lt.width,Lt.height),F===0&&(P.matrix.copy(Tt.matrix),P.matrix.decompose(P.position,P.quaternion,P.scale)),gt===!0&&P.cameras.push(Tt)}const _t=s.enabledFeatures;if(_t&&_t.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&g){h=n.getBinding();const F=h.getDepthInformation(ft[0]);F&&F.isValid&&F.texture&&x.init(F,s.renderState)}if(_t&&_t.includes("camera-access")&&g){t.state.unbindTexture(),h=n.getBinding();for(let F=0;F<ft.length;F++){const $t=ft[F].camera;if($t){let Lt=p[$t];Lt||(Lt=new v1,p[$t]=Lt);const Tt=h.getCameraImage($t);Lt.sourceTexture=Tt}}}}for(let ft=0;ft<y.length;ft++){const gt=M[ft],_t=y[ft];gt!==null&&_t!==void 0&&_t.update(gt,J,l||r)}z&&z(j,J),J.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:J}),m=null}const rt=new y1;rt.setAnimationLoop(q),this.setAnimationLoop=function(j){z=j},this.dispose=function(){}}}const Eo=new ss,b5=new le;function M5(i,t){function e(x,p){x.matrixAutoUpdate===!0&&x.updateMatrix(),p.value.copy(x.matrix)}function n(x,p){p.color.getRGB(x.fogColor.value,p1(i)),p.isFog?(x.fogNear.value=p.near,x.fogFar.value=p.far):p.isFogExp2&&(x.fogDensity.value=p.density)}function s(x,p,_,v,b){p.isMeshBasicMaterial||p.isMeshLambertMaterial?o(x,p):p.isMeshToonMaterial?(o(x,p),h(x,p)):p.isMeshPhongMaterial?(o(x,p),f(x,p)):p.isMeshStandardMaterial?(o(x,p),u(x,p),p.isMeshPhysicalMaterial&&d(x,p,b)):p.isMeshMatcapMaterial?(o(x,p),m(x,p)):p.isMeshDepthMaterial?o(x,p):p.isMeshDistanceMaterial?(o(x,p),g(x,p)):p.isMeshNormalMaterial?o(x,p):p.isLineBasicMaterial?(r(x,p),p.isLineDashedMaterial&&a(x,p)):p.isPointsMaterial?c(x,p,_,v):p.isSpriteMaterial?l(x,p):p.isShadowMaterial?(x.color.value.copy(p.color),x.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function o(x,p){x.opacity.value=p.opacity,p.color&&x.diffuse.value.copy(p.color),p.emissive&&x.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(x.map.value=p.map,e(p.map,x.mapTransform)),p.alphaMap&&(x.alphaMap.value=p.alphaMap,e(p.alphaMap,x.alphaMapTransform)),p.bumpMap&&(x.bumpMap.value=p.bumpMap,e(p.bumpMap,x.bumpMapTransform),x.bumpScale.value=p.bumpScale,p.side===Mn&&(x.bumpScale.value*=-1)),p.normalMap&&(x.normalMap.value=p.normalMap,e(p.normalMap,x.normalMapTransform),x.normalScale.value.copy(p.normalScale),p.side===Mn&&x.normalScale.value.negate()),p.displacementMap&&(x.displacementMap.value=p.displacementMap,e(p.displacementMap,x.displacementMapTransform),x.displacementScale.value=p.displacementScale,x.displacementBias.value=p.displacementBias),p.emissiveMap&&(x.emissiveMap.value=p.emissiveMap,e(p.emissiveMap,x.emissiveMapTransform)),p.specularMap&&(x.specularMap.value=p.specularMap,e(p.specularMap,x.specularMapTransform)),p.alphaTest>0&&(x.alphaTest.value=p.alphaTest);const _=t.get(p),v=_.envMap,b=_.envMapRotation;v&&(x.envMap.value=v,Eo.copy(b),Eo.x*=-1,Eo.y*=-1,Eo.z*=-1,v.isCubeTexture&&v.isRenderTargetTexture===!1&&(Eo.y*=-1,Eo.z*=-1),x.envMapRotation.value.setFromMatrix4(b5.makeRotationFromEuler(Eo)),x.flipEnvMap.value=v.isCubeTexture&&v.isRenderTargetTexture===!1?-1:1,x.reflectivity.value=p.reflectivity,x.ior.value=p.ior,x.refractionRatio.value=p.refractionRatio),p.lightMap&&(x.lightMap.value=p.lightMap,x.lightMapIntensity.value=p.lightMapIntensity,e(p.lightMap,x.lightMapTransform)),p.aoMap&&(x.aoMap.value=p.aoMap,x.aoMapIntensity.value=p.aoMapIntensity,e(p.aoMap,x.aoMapTransform))}function r(x,p){x.diffuse.value.copy(p.color),x.opacity.value=p.opacity,p.map&&(x.map.value=p.map,e(p.map,x.mapTransform))}function a(x,p){x.dashSize.value=p.dashSize,x.totalSize.value=p.dashSize+p.gapSize,x.scale.value=p.scale}function c(x,p,_,v){x.diffuse.value.copy(p.color),x.opacity.value=p.opacity,x.size.value=p.size*_,x.scale.value=v*.5,p.map&&(x.map.value=p.map,e(p.map,x.uvTransform)),p.alphaMap&&(x.alphaMap.value=p.alphaMap,e(p.alphaMap,x.alphaMapTransform)),p.alphaTest>0&&(x.alphaTest.value=p.alphaTest)}function l(x,p){x.diffuse.value.copy(p.color),x.opacity.value=p.opacity,x.rotation.value=p.rotation,p.map&&(x.map.value=p.map,e(p.map,x.mapTransform)),p.alphaMap&&(x.alphaMap.value=p.alphaMap,e(p.alphaMap,x.alphaMapTransform)),p.alphaTest>0&&(x.alphaTest.value=p.alphaTest)}function f(x,p){x.specular.value.copy(p.specular),x.shininess.value=Math.max(p.shininess,1e-4)}function h(x,p){p.gradientMap&&(x.gradientMap.value=p.gradientMap)}function u(x,p){x.metalness.value=p.metalness,p.metalnessMap&&(x.metalnessMap.value=p.metalnessMap,e(p.metalnessMap,x.metalnessMapTransform)),x.roughness.value=p.roughness,p.roughnessMap&&(x.roughnessMap.value=p.roughnessMap,e(p.roughnessMap,x.roughnessMapTransform)),p.envMap&&(x.envMapIntensity.value=p.envMapIntensity)}function d(x,p,_){x.ior.value=p.ior,p.sheen>0&&(x.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),x.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(x.sheenColorMap.value=p.sheenColorMap,e(p.sheenColorMap,x.sheenColorMapTransform)),p.sheenRoughnessMap&&(x.sheenRoughnessMap.value=p.sheenRoughnessMap,e(p.sheenRoughnessMap,x.sheenRoughnessMapTransform))),p.clearcoat>0&&(x.clearcoat.value=p.clearcoat,x.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(x.clearcoatMap.value=p.clearcoatMap,e(p.clearcoatMap,x.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(x.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,e(p.clearcoatRoughnessMap,x.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(x.clearcoatNormalMap.value=p.clearcoatNormalMap,e(p.clearcoatNormalMap,x.clearcoatNormalMapTransform),x.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===Mn&&x.clearcoatNormalScale.value.negate())),p.dispersion>0&&(x.dispersion.value=p.dispersion),p.iridescence>0&&(x.iridescence.value=p.iridescence,x.iridescenceIOR.value=p.iridescenceIOR,x.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],x.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(x.iridescenceMap.value=p.iridescenceMap,e(p.iridescenceMap,x.iridescenceMapTransform)),p.iridescenceThicknessMap&&(x.iridescenceThicknessMap.value=p.iridescenceThicknessMap,e(p.iridescenceThicknessMap,x.iridescenceThicknessMapTransform))),p.transmission>0&&(x.transmission.value=p.transmission,x.transmissionSamplerMap.value=_.texture,x.transmissionSamplerSize.value.set(_.width,_.height),p.transmissionMap&&(x.transmissionMap.value=p.transmissionMap,e(p.transmissionMap,x.transmissionMapTransform)),x.thickness.value=p.thickness,p.thicknessMap&&(x.thicknessMap.value=p.thicknessMap,e(p.thicknessMap,x.thicknessMapTransform)),x.attenuationDistance.value=p.attenuationDistance,x.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(x.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(x.anisotropyMap.value=p.anisotropyMap,e(p.anisotropyMap,x.anisotropyMapTransform))),x.specularIntensity.value=p.specularIntensity,x.specularColor.value.copy(p.specularColor),p.specularColorMap&&(x.specularColorMap.value=p.specularColorMap,e(p.specularColorMap,x.specularColorMapTransform)),p.specularIntensityMap&&(x.specularIntensityMap.value=p.specularIntensityMap,e(p.specularIntensityMap,x.specularIntensityMapTransform))}function m(x,p){p.matcap&&(x.matcap.value=p.matcap)}function g(x,p){const _=t.get(p).light;x.referencePosition.value.setFromMatrixPosition(_.matrixWorld),x.nearDistance.value=_.shadow.camera.near,x.farDistance.value=_.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function y5(i,t,e,n){let s={},o={},r=[];const a=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function c(_,v){const b=v.program;n.uniformBlockBinding(_,b)}function l(_,v){let b=s[_.id];b===void 0&&(m(_),b=f(_),s[_.id]=b,_.addEventListener("dispose",x));const y=v.program;n.updateUBOMapping(_,y);const M=t.render.frame;o[_.id]!==M&&(u(_),o[_.id]=M)}function f(_){const v=h();_.__bindingPointIndex=v;const b=i.createBuffer(),y=_.__size,M=_.usage;return i.bindBuffer(i.UNIFORM_BUFFER,b),i.bufferData(i.UNIFORM_BUFFER,y,M),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,v,b),b}function h(){for(let _=0;_<a;_++)if(r.indexOf(_)===-1)return r.push(_),_;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function u(_){const v=s[_.id],b=_.uniforms,y=_.__cache;i.bindBuffer(i.UNIFORM_BUFFER,v);for(let M=0,T=b.length;M<T;M++){const A=Array.isArray(b[M])?b[M]:[b[M]];for(let S=0,E=A.length;S<E;S++){const w=A[S];if(d(w,M,S,y)===!0){const P=w.__offset,U=Array.isArray(w.value)?w.value:[w.value];let B=0;for(let H=0;H<U.length;H++){const L=U[H],N=g(L);typeof L=="number"||typeof L=="boolean"?(w.__data[0]=L,i.bufferSubData(i.UNIFORM_BUFFER,P+B,w.__data)):L.isMatrix3?(w.__data[0]=L.elements[0],w.__data[1]=L.elements[1],w.__data[2]=L.elements[2],w.__data[3]=0,w.__data[4]=L.elements[3],w.__data[5]=L.elements[4],w.__data[6]=L.elements[5],w.__data[7]=0,w.__data[8]=L.elements[6],w.__data[9]=L.elements[7],w.__data[10]=L.elements[8],w.__data[11]=0):(L.toArray(w.__data,B),B+=N.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,P,w.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function d(_,v,b,y){const M=_.value,T=v+"_"+b;if(y[T]===void 0)return typeof M=="number"||typeof M=="boolean"?y[T]=M:y[T]=M.clone(),!0;{const A=y[T];if(typeof M=="number"||typeof M=="boolean"){if(A!==M)return y[T]=M,!0}else if(A.equals(M)===!1)return A.copy(M),!0}return!1}function m(_){const v=_.uniforms;let b=0;const y=16;for(let T=0,A=v.length;T<A;T++){const S=Array.isArray(v[T])?v[T]:[v[T]];for(let E=0,w=S.length;E<w;E++){const P=S[E],U=Array.isArray(P.value)?P.value:[P.value];for(let B=0,H=U.length;B<H;B++){const L=U[B],N=g(L),I=b%y,O=I%N.boundary,W=I+O;b+=O,W!==0&&y-W<N.storage&&(b+=y-W),P.__data=new Float32Array(N.storage/Float32Array.BYTES_PER_ELEMENT),P.__offset=b,b+=N.storage}}}const M=b%y;return M>0&&(b+=y-M),_.__size=b,_.__cache={},this}function g(_){const v={boundary:0,storage:0};return typeof _=="number"||typeof _=="boolean"?(v.boundary=4,v.storage=4):_.isVector2?(v.boundary=8,v.storage=8):_.isVector3||_.isColor?(v.boundary=16,v.storage=12):_.isVector4?(v.boundary=16,v.storage=16):_.isMatrix3?(v.boundary=48,v.storage=48):_.isMatrix4?(v.boundary=64,v.storage=64):_.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",_),v}function x(_){const v=_.target;v.removeEventListener("dispose",x);const b=r.indexOf(v.__bindingPointIndex);r.splice(b,1),i.deleteBuffer(s[v.id]),delete s[v.id],delete o[v.id]}function p(){for(const _ in s)i.deleteBuffer(s[_]);r=[],s={},o={}}return{bind:c,update:l,dispose:p}}class R1{constructor(t={}){const{canvas:e=Q2(),context:n=null,depth:s=!0,stencil:o=!1,alpha:r=!1,antialias:a=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:f="default",failIfMajorPerformanceCaveat:h=!1,reversedDepthBuffer:u=!1}=t;this.isWebGLRenderer=!0;let d;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");d=n.getContextAttributes().alpha}else d=r;const m=new Uint32Array(4),g=new Int32Array(4);let x=null,p=null;const _=[],v=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=so,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const b=this;let y=!1;this._outputColorSpace=wn;let M=0,T=0,A=null,S=-1,E=null;const w=new Te,P=new Te;let U=null;const B=new Pt(0);let H=0,L=e.width,N=e.height,I=1,O=null,W=null;const Y=new Te(0,0,L,N),et=new Te(0,0,L,N);let z=!1;const q=new mu;let rt=!1,j=!1;const J=new le,ft=new $,gt=new Te,_t={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let It=!1;function te(){return A===null?I:1}let F=n;function $t(C,V){return e.getContext(C,V)}try{const C={alpha:!0,depth:s,stencil:o,antialias:a,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:f,failIfMajorPerformanceCaveat:h};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${eu}`),e.addEventListener("webglcontextlost",ut,!1),e.addEventListener("webglcontextrestored",yt,!1),e.addEventListener("webglcontextcreationerror",st,!1),F===null){const V="webgl2";if(F=$t(V,C),F===null)throw $t(V)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(C){throw console.error("THREE.WebGLRenderer: "+C.message),C}let Lt,Tt,lt,Qt,bt,Ft,Jt,re,D,R,X,tt,it,Q,wt,ht,At,Rt,at,vt,Bt,Ct,mt,Gt;function k(){Lt=new Lg(F),Lt.init(),Ct=new m5(F,Lt),Tt=new Ag(F,Lt,t,Ct),lt=new d5(F,Lt),Tt.reversedDepthBuffer&&u&&lt.buffers.depth.setReversed(!0),Qt=new Fg(F),bt=new t5,Ft=new p5(F,Lt,lt,bt,Tt,Ct,Qt),Jt=new Cg(b),re=new Ig(b),D=new Vm(F),mt=new Eg(F,D),R=new Ug(F,D,Qt,mt),X=new Og(F,R,D,Qt),at=new Ng(F,Tt,Ft),ht=new Rg(bt),tt=new Q4(b,Jt,re,Lt,Tt,mt,ht),it=new M5(b,bt),Q=new n5,wt=new c5(Lt),Rt=new Sg(b,Jt,re,lt,X,d,c),At=new h5(b,X,Tt),Gt=new y5(F,Qt,Tt,lt),vt=new Tg(F,Lt,Qt),Bt=new zg(F,Lt,Qt),Qt.programs=tt.programs,b.capabilities=Tt,b.extensions=Lt,b.properties=bt,b.renderLists=Q,b.shadowMap=At,b.state=lt,b.info=Qt}k();const ct=new v5(b,F);this.xr=ct,this.getContext=function(){return F},this.getContextAttributes=function(){return F.getContextAttributes()},this.forceContextLoss=function(){const C=Lt.get("WEBGL_lose_context");C&&C.loseContext()},this.forceContextRestore=function(){const C=Lt.get("WEBGL_lose_context");C&&C.restoreContext()},this.getPixelRatio=function(){return I},this.setPixelRatio=function(C){C!==void 0&&(I=C,this.setSize(L,N,!1))},this.getSize=function(C){return C.set(L,N)},this.setSize=function(C,V,K=!0){if(ct.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}L=C,N=V,e.width=Math.floor(C*I),e.height=Math.floor(V*I),K===!0&&(e.style.width=C+"px",e.style.height=V+"px"),this.setViewport(0,0,C,V)},this.getDrawingBufferSize=function(C){return C.set(L*I,N*I).floor()},this.setDrawingBufferSize=function(C,V,K){L=C,N=V,I=K,e.width=Math.floor(C*K),e.height=Math.floor(V*K),this.setViewport(0,0,C,V)},this.getCurrentViewport=function(C){return C.copy(w)},this.getViewport=function(C){return C.copy(Y)},this.setViewport=function(C,V,K,Z){C.isVector4?Y.set(C.x,C.y,C.z,C.w):Y.set(C,V,K,Z),lt.viewport(w.copy(Y).multiplyScalar(I).round())},this.getScissor=function(C){return C.copy(et)},this.setScissor=function(C,V,K,Z){C.isVector4?et.set(C.x,C.y,C.z,C.w):et.set(C,V,K,Z),lt.scissor(P.copy(et).multiplyScalar(I).round())},this.getScissorTest=function(){return z},this.setScissorTest=function(C){lt.setScissorTest(z=C)},this.setOpaqueSort=function(C){O=C},this.setTransparentSort=function(C){W=C},this.getClearColor=function(C){return C.copy(Rt.getClearColor())},this.setClearColor=function(){Rt.setClearColor(...arguments)},this.getClearAlpha=function(){return Rt.getClearAlpha()},this.setClearAlpha=function(){Rt.setClearAlpha(...arguments)},this.clear=function(C=!0,V=!0,K=!0){let Z=0;if(C){let G=!1;if(A!==null){const ot=A.texture.format;G=ot===lu||ot===cu||ot===au}if(G){const ot=A.texture.type,xt=ot===is||ot===Wo||ot===Ia||ot===La||ot===su||ot===ou,St=Rt.getClearColor(),Mt=Rt.getClearAlpha(),Ot=St.r,kt=St.g,Ut=St.b;xt?(m[0]=Ot,m[1]=kt,m[2]=Ut,m[3]=Mt,F.clearBufferuiv(F.COLOR,0,m)):(g[0]=Ot,g[1]=kt,g[2]=Ut,g[3]=Mt,F.clearBufferiv(F.COLOR,0,g))}else Z|=F.COLOR_BUFFER_BIT}V&&(Z|=F.DEPTH_BUFFER_BIT),K&&(Z|=F.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),F.clear(Z)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",ut,!1),e.removeEventListener("webglcontextrestored",yt,!1),e.removeEventListener("webglcontextcreationerror",st,!1),Rt.dispose(),Q.dispose(),wt.dispose(),bt.dispose(),Jt.dispose(),re.dispose(),X.dispose(),mt.dispose(),Gt.dispose(),tt.dispose(),ct.dispose(),ct.removeEventListener("sessionstart",Bi),ct.removeEventListener("sessionend",Pu),go.stop()};function ut(C){C.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),y=!0}function yt(){console.log("THREE.WebGLRenderer: Context Restored."),y=!1;const C=Qt.autoReset,V=At.enabled,K=At.autoUpdate,Z=At.needsUpdate,G=At.type;k(),Qt.autoReset=C,At.enabled=V,At.autoUpdate=K,At.needsUpdate=Z,At.type=G}function st(C){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",C.statusMessage)}function nt(C){const V=C.target;V.removeEventListener("dispose",nt),Et(V)}function Et(C){Vt(C),bt.remove(C)}function Vt(C){const V=bt.get(C).programs;V!==void 0&&(V.forEach(function(K){tt.releaseProgram(K)}),C.isShaderMaterial&&tt.releaseShaderCache(C))}this.renderBufferDirect=function(C,V,K,Z,G,ot){V===null&&(V=_t);const xt=G.isMesh&&G.matrixWorld.determinant()<0,St=Ep(C,V,K,Z,G);lt.setMaterial(Z,xt);let Mt=K.index,Ot=1;if(Z.wireframe===!0){if(Mt=R.getWireframeAttribute(K),Mt===void 0)return;Ot=2}const kt=K.drawRange,Ut=K.attributes.position;let Yt=kt.start*Ot,ae=(kt.start+kt.count)*Ot;ot!==null&&(Yt=Math.max(Yt,ot.start*Ot),ae=Math.min(ae,(ot.start+ot.count)*Ot)),Mt!==null?(Yt=Math.max(Yt,0),ae=Math.min(ae,Mt.count)):Ut!=null&&(Yt=Math.max(Yt,0),ae=Math.min(ae,Ut.count));const Re=ae-Yt;if(Re<0||Re===1/0)return;mt.setup(G,Z,St,K,Mt);let me,fe=vt;if(Mt!==null&&(me=D.get(Mt),fe=Bt,fe.setIndex(me)),G.isMesh)Z.wireframe===!0?(lt.setLineWidth(Z.wireframeLinewidth*te()),fe.setMode(F.LINES)):fe.setMode(F.TRIANGLES);else if(G.isLine){let zt=Z.linewidth;zt===void 0&&(zt=1),lt.setLineWidth(zt*te()),G.isLineSegments?fe.setMode(F.LINES):G.isLineLoop?fe.setMode(F.LINE_LOOP):fe.setMode(F.LINE_STRIP)}else G.isPoints?fe.setMode(F.POINTS):G.isSprite&&fe.setMode(F.TRIANGLES);if(G.isBatchedMesh)if(G._multiDrawInstances!==null)Na("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),fe.renderMultiDrawInstances(G._multiDrawStarts,G._multiDrawCounts,G._multiDrawCount,G._multiDrawInstances);else if(Lt.get("WEBGL_multi_draw"))fe.renderMultiDraw(G._multiDrawStarts,G._multiDrawCounts,G._multiDrawCount);else{const zt=G._multiDrawStarts,be=G._multiDrawCounts,ee=G._multiDrawCount,Nn=Mt?D.get(Mt).bytesPerElement:1,tr=bt.get(Z).currentProgram.getUniforms();for(let On=0;On<ee;On++)tr.setValue(F,"_gl_DrawID",On),fe.render(zt[On]/Nn,be[On])}else if(G.isInstancedMesh)fe.renderInstances(Yt,Re,G.count);else if(K.isInstancedBufferGeometry){const zt=K._maxInstanceCount!==void 0?K._maxInstanceCount:1/0,be=Math.min(K.instanceCount,zt);fe.renderInstances(Yt,Re,be)}else fe.render(Yt,Re)};function ue(C,V,K){C.transparent===!0&&C.side===bs&&C.forceSinglePass===!1?(C.side=Mn,C.needsUpdate=!0,ec(C,V,K),C.side=co,C.needsUpdate=!0,ec(C,V,K),C.side=bs):ec(C,V,K)}this.compile=function(C,V,K=null){K===null&&(K=C),p=wt.get(K),p.init(V),v.push(p),K.traverseVisible(function(G){G.isLight&&G.layers.test(V.layers)&&(p.pushLight(G),G.castShadow&&p.pushShadow(G))}),C!==K&&C.traverseVisible(function(G){G.isLight&&G.layers.test(V.layers)&&(p.pushLight(G),G.castShadow&&p.pushShadow(G))}),p.setupLights();const Z=new Set;return C.traverse(function(G){if(!(G.isMesh||G.isPoints||G.isLine||G.isSprite))return;const ot=G.material;if(ot)if(Array.isArray(ot))for(let xt=0;xt<ot.length;xt++){const St=ot[xt];ue(St,K,G),Z.add(St)}else ue(ot,K,G),Z.add(ot)}),p=v.pop(),Z},this.compileAsync=function(C,V,K=null){const Z=this.compile(C,V,K);return new Promise(G=>{function ot(){if(Z.forEach(function(xt){bt.get(xt).currentProgram.isReady()&&Z.delete(xt)}),Z.size===0){G(C);return}setTimeout(ot,10)}Lt.get("KHR_parallel_shader_compile")!==null?ot():setTimeout(ot,10)})};let ie=null;function cs(C){ie&&ie(C)}function Bi(){go.stop()}function Pu(){go.start()}const go=new y1;go.setAnimationLoop(cs),typeof self<"u"&&go.setContext(self),this.setAnimationLoop=function(C){ie=C,ct.setAnimationLoop(C),C===null?go.stop():go.start()},ct.addEventListener("sessionstart",Bi),ct.addEventListener("sessionend",Pu),this.render=function(C,V){if(V!==void 0&&V.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(y===!0)return;if(C.matrixWorldAutoUpdate===!0&&C.updateMatrixWorld(),V.parent===null&&V.matrixWorldAutoUpdate===!0&&V.updateMatrixWorld(),ct.enabled===!0&&ct.isPresenting===!0&&(ct.cameraAutoUpdate===!0&&ct.updateCamera(V),V=ct.getCamera()),C.isScene===!0&&C.onBeforeRender(b,C,V,A),p=wt.get(C,v.length),p.init(V),v.push(p),J.multiplyMatrices(V.projectionMatrix,V.matrixWorldInverse),q.setFromProjectionMatrix(J,Ji,V.reversedDepth),j=this.localClippingEnabled,rt=ht.init(this.clippingPlanes,j),x=Q.get(C,_.length),x.init(),_.push(x),ct.enabled===!0&&ct.isPresenting===!0){const ot=b.xr.getDepthSensingMesh();ot!==null&&Ll(ot,V,-1/0,b.sortObjects)}Ll(C,V,0,b.sortObjects),x.finish(),b.sortObjects===!0&&x.sort(O,W),It=ct.enabled===!1||ct.isPresenting===!1||ct.hasDepthSensing()===!1,It&&Rt.addToRenderList(x,C),this.info.render.frame++,rt===!0&&ht.beginShadows();const K=p.state.shadowsArray;At.render(K,C,V),rt===!0&&ht.endShadows(),this.info.autoReset===!0&&this.info.reset();const Z=x.opaque,G=x.transmissive;if(p.setupLights(),V.isArrayCamera){const ot=V.cameras;if(G.length>0)for(let xt=0,St=ot.length;xt<St;xt++){const Mt=ot[xt];Iu(Z,G,C,Mt)}It&&Rt.render(C);for(let xt=0,St=ot.length;xt<St;xt++){const Mt=ot[xt];Du(x,C,Mt,Mt.viewport)}}else G.length>0&&Iu(Z,G,C,V),It&&Rt.render(C),Du(x,C,V);A!==null&&T===0&&(Ft.updateMultisampleRenderTarget(A),Ft.updateRenderTargetMipmap(A)),C.isScene===!0&&C.onAfterRender(b,C,V),mt.resetDefaultState(),S=-1,E=null,v.pop(),v.length>0?(p=v[v.length-1],rt===!0&&ht.setGlobalState(b.clippingPlanes,p.state.camera)):p=null,_.pop(),_.length>0?x=_[_.length-1]:x=null};function Ll(C,V,K,Z){if(C.visible===!1)return;if(C.layers.test(V.layers)){if(C.isGroup)K=C.renderOrder;else if(C.isLOD)C.autoUpdate===!0&&C.update(V);else if(C.isLight)p.pushLight(C),C.castShadow&&p.pushShadow(C);else if(C.isSprite){if(!C.frustumCulled||q.intersectsSprite(C)){Z&&gt.setFromMatrixPosition(C.matrixWorld).applyMatrix4(J);const xt=X.update(C),St=C.material;St.visible&&x.push(C,xt,St,K,gt.z,null)}}else if((C.isMesh||C.isLine||C.isPoints)&&(!C.frustumCulled||q.intersectsObject(C))){const xt=X.update(C),St=C.material;if(Z&&(C.boundingSphere!==void 0?(C.boundingSphere===null&&C.computeBoundingSphere(),gt.copy(C.boundingSphere.center)):(xt.boundingSphere===null&&xt.computeBoundingSphere(),gt.copy(xt.boundingSphere.center)),gt.applyMatrix4(C.matrixWorld).applyMatrix4(J)),Array.isArray(St)){const Mt=xt.groups;for(let Ot=0,kt=Mt.length;Ot<kt;Ot++){const Ut=Mt[Ot],Yt=St[Ut.materialIndex];Yt&&Yt.visible&&x.push(C,xt,Yt,K,gt.z,Ut)}}else St.visible&&x.push(C,xt,St,K,gt.z,null)}}const ot=C.children;for(let xt=0,St=ot.length;xt<St;xt++)Ll(ot[xt],V,K,Z)}function Du(C,V,K,Z){const G=C.opaque,ot=C.transmissive,xt=C.transparent;p.setupLightsView(K),rt===!0&&ht.setGlobalState(b.clippingPlanes,K),Z&&lt.viewport(w.copy(Z)),G.length>0&&tc(G,V,K),ot.length>0&&tc(ot,V,K),xt.length>0&&tc(xt,V,K),lt.buffers.depth.setTest(!0),lt.buffers.depth.setMask(!0),lt.buffers.color.setMask(!0),lt.setPolygonOffset(!1)}function Iu(C,V,K,Z){if((K.isScene===!0?K.overrideMaterial:null)!==null)return;p.state.transmissionRenderTarget[Z.id]===void 0&&(p.state.transmissionRenderTarget[Z.id]=new Fi(1,1,{generateMipmaps:!0,type:Lt.has("EXT_color_buffer_half_float")||Lt.has("EXT_color_buffer_float")?ja:is,minFilter:Uo,samples:4,stencilBuffer:o,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:ne.workingColorSpace}));const ot=p.state.transmissionRenderTarget[Z.id],xt=Z.viewport||w;ot.setSize(xt.z*b.transmissionResolutionScale,xt.w*b.transmissionResolutionScale);const St=b.getRenderTarget(),Mt=b.getActiveCubeFace(),Ot=b.getActiveMipmapLevel();b.setRenderTarget(ot),b.getClearColor(B),H=b.getClearAlpha(),H<1&&b.setClearColor(16777215,.5),b.clear(),It&&Rt.render(K);const kt=b.toneMapping;b.toneMapping=so;const Ut=Z.viewport;if(Z.viewport!==void 0&&(Z.viewport=void 0),p.setupLightsView(Z),rt===!0&&ht.setGlobalState(b.clippingPlanes,Z),tc(C,K,Z),Ft.updateMultisampleRenderTarget(ot),Ft.updateRenderTargetMipmap(ot),Lt.has("WEBGL_multisampled_render_to_texture")===!1){let Yt=!1;for(let ae=0,Re=V.length;ae<Re;ae++){const me=V[ae],fe=me.object,zt=me.geometry,be=me.material,ee=me.group;if(be.side===bs&&fe.layers.test(Z.layers)){const Nn=be.side;be.side=Mn,be.needsUpdate=!0,Lu(fe,K,Z,zt,be,ee),be.side=Nn,be.needsUpdate=!0,Yt=!0}}Yt===!0&&(Ft.updateMultisampleRenderTarget(ot),Ft.updateRenderTargetMipmap(ot))}b.setRenderTarget(St,Mt,Ot),b.setClearColor(B,H),Ut!==void 0&&(Z.viewport=Ut),b.toneMapping=kt}function tc(C,V,K){const Z=V.isScene===!0?V.overrideMaterial:null;for(let G=0,ot=C.length;G<ot;G++){const xt=C[G],St=xt.object,Mt=xt.geometry,Ot=xt.group;let kt=xt.material;kt.allowOverride===!0&&Z!==null&&(kt=Z),St.layers.test(K.layers)&&Lu(St,V,K,Mt,kt,Ot)}}function Lu(C,V,K,Z,G,ot){C.onBeforeRender(b,V,K,Z,G,ot),C.modelViewMatrix.multiplyMatrices(K.matrixWorldInverse,C.matrixWorld),C.normalMatrix.getNormalMatrix(C.modelViewMatrix),G.onBeforeRender(b,V,K,Z,C,ot),G.transparent===!0&&G.side===bs&&G.forceSinglePass===!1?(G.side=Mn,G.needsUpdate=!0,b.renderBufferDirect(K,V,Z,G,C,ot),G.side=co,G.needsUpdate=!0,b.renderBufferDirect(K,V,Z,G,C,ot),G.side=bs):b.renderBufferDirect(K,V,Z,G,C,ot),C.onAfterRender(b,V,K,Z,G,ot)}function ec(C,V,K){V.isScene!==!0&&(V=_t);const Z=bt.get(C),G=p.state.lights,ot=p.state.shadowsArray,xt=G.state.version,St=tt.getParameters(C,G.state,ot,V,K),Mt=tt.getProgramCacheKey(St);let Ot=Z.programs;Z.environment=C.isMeshStandardMaterial?V.environment:null,Z.fog=V.fog,Z.envMap=(C.isMeshStandardMaterial?re:Jt).get(C.envMap||Z.environment),Z.envMapRotation=Z.environment!==null&&C.envMap===null?V.environmentRotation:C.envMapRotation,Ot===void 0&&(C.addEventListener("dispose",nt),Ot=new Map,Z.programs=Ot);let kt=Ot.get(Mt);if(kt!==void 0){if(Z.currentProgram===kt&&Z.lightsStateVersion===xt)return zu(C,St),kt}else St.uniforms=tt.getUniforms(C),C.onBeforeCompile(St,b),kt=tt.acquireProgram(St,Mt),Ot.set(Mt,kt),Z.uniforms=St.uniforms;const Ut=Z.uniforms;return(!C.isShaderMaterial&&!C.isRawShaderMaterial||C.clipping===!0)&&(Ut.clippingPlanes=ht.uniform),zu(C,St),Z.needsLights=Ap(C),Z.lightsStateVersion=xt,Z.needsLights&&(Ut.ambientLightColor.value=G.state.ambient,Ut.lightProbe.value=G.state.probe,Ut.directionalLights.value=G.state.directional,Ut.directionalLightShadows.value=G.state.directionalShadow,Ut.spotLights.value=G.state.spot,Ut.spotLightShadows.value=G.state.spotShadow,Ut.rectAreaLights.value=G.state.rectArea,Ut.ltc_1.value=G.state.rectAreaLTC1,Ut.ltc_2.value=G.state.rectAreaLTC2,Ut.pointLights.value=G.state.point,Ut.pointLightShadows.value=G.state.pointShadow,Ut.hemisphereLights.value=G.state.hemi,Ut.directionalShadowMap.value=G.state.directionalShadowMap,Ut.directionalShadowMatrix.value=G.state.directionalShadowMatrix,Ut.spotShadowMap.value=G.state.spotShadowMap,Ut.spotLightMatrix.value=G.state.spotLightMatrix,Ut.spotLightMap.value=G.state.spotLightMap,Ut.pointShadowMap.value=G.state.pointShadowMap,Ut.pointShadowMatrix.value=G.state.pointShadowMatrix),Z.currentProgram=kt,Z.uniformsList=null,kt}function Uu(C){if(C.uniformsList===null){const V=C.currentProgram.getUniforms();C.uniformsList=Xc.seqWithValue(V.seq,C.uniforms)}return C.uniformsList}function zu(C,V){const K=bt.get(C);K.outputColorSpace=V.outputColorSpace,K.batching=V.batching,K.batchingColor=V.batchingColor,K.instancing=V.instancing,K.instancingColor=V.instancingColor,K.instancingMorph=V.instancingMorph,K.skinning=V.skinning,K.morphTargets=V.morphTargets,K.morphNormals=V.morphNormals,K.morphColors=V.morphColors,K.morphTargetsCount=V.morphTargetsCount,K.numClippingPlanes=V.numClippingPlanes,K.numIntersection=V.numClipIntersection,K.vertexAlphas=V.vertexAlphas,K.vertexTangents=V.vertexTangents,K.toneMapping=V.toneMapping}function Ep(C,V,K,Z,G){V.isScene!==!0&&(V=_t),Ft.resetTextureUnits();const ot=V.fog,xt=Z.isMeshStandardMaterial?V.environment:null,St=A===null?b.outputColorSpace:A.isXRRenderTarget===!0?A.texture.colorSpace:qr,Mt=(Z.isMeshStandardMaterial?re:Jt).get(Z.envMap||xt),Ot=Z.vertexColors===!0&&!!K.attributes.color&&K.attributes.color.itemSize===4,kt=!!K.attributes.tangent&&(!!Z.normalMap||Z.anisotropy>0),Ut=!!K.morphAttributes.position,Yt=!!K.morphAttributes.normal,ae=!!K.morphAttributes.color;let Re=so;Z.toneMapped&&(A===null||A.isXRRenderTarget===!0)&&(Re=b.toneMapping);const me=K.morphAttributes.position||K.morphAttributes.normal||K.morphAttributes.color,fe=me!==void 0?me.length:0,zt=bt.get(Z),be=p.state.lights;if(rt===!0&&(j===!0||C!==E)){const ln=C===E&&Z.id===S;ht.setState(Z,C,ln)}let ee=!1;Z.version===zt.__version?(zt.needsLights&&zt.lightsStateVersion!==be.state.version||zt.outputColorSpace!==St||G.isBatchedMesh&&zt.batching===!1||!G.isBatchedMesh&&zt.batching===!0||G.isBatchedMesh&&zt.batchingColor===!0&&G.colorTexture===null||G.isBatchedMesh&&zt.batchingColor===!1&&G.colorTexture!==null||G.isInstancedMesh&&zt.instancing===!1||!G.isInstancedMesh&&zt.instancing===!0||G.isSkinnedMesh&&zt.skinning===!1||!G.isSkinnedMesh&&zt.skinning===!0||G.isInstancedMesh&&zt.instancingColor===!0&&G.instanceColor===null||G.isInstancedMesh&&zt.instancingColor===!1&&G.instanceColor!==null||G.isInstancedMesh&&zt.instancingMorph===!0&&G.morphTexture===null||G.isInstancedMesh&&zt.instancingMorph===!1&&G.morphTexture!==null||zt.envMap!==Mt||Z.fog===!0&&zt.fog!==ot||zt.numClippingPlanes!==void 0&&(zt.numClippingPlanes!==ht.numPlanes||zt.numIntersection!==ht.numIntersection)||zt.vertexAlphas!==Ot||zt.vertexTangents!==kt||zt.morphTargets!==Ut||zt.morphNormals!==Yt||zt.morphColors!==ae||zt.toneMapping!==Re||zt.morphTargetsCount!==fe)&&(ee=!0):(ee=!0,zt.__version=Z.version);let Nn=zt.currentProgram;ee===!0&&(Nn=ec(Z,V,G));let tr=!1,On=!1,ea=!1;const Me=Nn.getUniforms(),Kn=zt.uniforms;if(lt.useProgram(Nn.program)&&(tr=!0,On=!0,ea=!0),Z.id!==S&&(S=Z.id,On=!0),tr||E!==C){lt.buffers.depth.getReversed()&&C.reversedDepth!==!0&&(C._reversedDepth=!0,C.updateProjectionMatrix()),Me.setValue(F,"projectionMatrix",C.projectionMatrix),Me.setValue(F,"viewMatrix",C.matrixWorldInverse);const Sn=Me.map.cameraPosition;Sn!==void 0&&Sn.setValue(F,ft.setFromMatrixPosition(C.matrixWorld)),Tt.logarithmicDepthBuffer&&Me.setValue(F,"logDepthBufFC",2/(Math.log(C.far+1)/Math.LN2)),(Z.isMeshPhongMaterial||Z.isMeshToonMaterial||Z.isMeshLambertMaterial||Z.isMeshBasicMaterial||Z.isMeshStandardMaterial||Z.isShaderMaterial)&&Me.setValue(F,"isOrthographic",C.isOrthographicCamera===!0),E!==C&&(E=C,On=!0,ea=!0)}if(G.isSkinnedMesh){Me.setOptional(F,G,"bindMatrix"),Me.setOptional(F,G,"bindMatrixInverse");const ln=G.skeleton;ln&&(ln.boneTexture===null&&ln.computeBoneTexture(),Me.setValue(F,"boneTexture",ln.boneTexture,Ft))}G.isBatchedMesh&&(Me.setOptional(F,G,"batchingTexture"),Me.setValue(F,"batchingTexture",G._matricesTexture,Ft),Me.setOptional(F,G,"batchingIdTexture"),Me.setValue(F,"batchingIdTexture",G._indirectTexture,Ft),Me.setOptional(F,G,"batchingColorTexture"),G._colorsTexture!==null&&Me.setValue(F,"batchingColorTexture",G._colorsTexture,Ft));const Zn=K.morphAttributes;if((Zn.position!==void 0||Zn.normal!==void 0||Zn.color!==void 0)&&at.update(G,K,Nn),(On||zt.receiveShadow!==G.receiveShadow)&&(zt.receiveShadow=G.receiveShadow,Me.setValue(F,"receiveShadow",G.receiveShadow)),Z.isMeshGouraudMaterial&&Z.envMap!==null&&(Kn.envMap.value=Mt,Kn.flipEnvMap.value=Mt.isCubeTexture&&Mt.isRenderTargetTexture===!1?-1:1),Z.isMeshStandardMaterial&&Z.envMap===null&&V.environment!==null&&(Kn.envMapIntensity.value=V.environmentIntensity),On&&(Me.setValue(F,"toneMappingExposure",b.toneMappingExposure),zt.needsLights&&Tp(Kn,ea),ot&&Z.fog===!0&&it.refreshFogUniforms(Kn,ot),it.refreshMaterialUniforms(Kn,Z,I,N,p.state.transmissionRenderTarget[C.id]),Xc.upload(F,Uu(zt),Kn,Ft)),Z.isShaderMaterial&&Z.uniformsNeedUpdate===!0&&(Xc.upload(F,Uu(zt),Kn,Ft),Z.uniformsNeedUpdate=!1),Z.isSpriteMaterial&&Me.setValue(F,"center",G.center),Me.setValue(F,"modelViewMatrix",G.modelViewMatrix),Me.setValue(F,"normalMatrix",G.normalMatrix),Me.setValue(F,"modelMatrix",G.matrixWorld),Z.isShaderMaterial||Z.isRawShaderMaterial){const ln=Z.uniformsGroups;for(let Sn=0,Ul=ln.length;Sn<Ul;Sn++){const _o=ln[Sn];Gt.update(_o,Nn),Gt.bind(_o,Nn)}}return Nn}function Tp(C,V){C.ambientLightColor.needsUpdate=V,C.lightProbe.needsUpdate=V,C.directionalLights.needsUpdate=V,C.directionalLightShadows.needsUpdate=V,C.pointLights.needsUpdate=V,C.pointLightShadows.needsUpdate=V,C.spotLights.needsUpdate=V,C.spotLightShadows.needsUpdate=V,C.rectAreaLights.needsUpdate=V,C.hemisphereLights.needsUpdate=V}function Ap(C){return C.isMeshLambertMaterial||C.isMeshToonMaterial||C.isMeshPhongMaterial||C.isMeshStandardMaterial||C.isShadowMaterial||C.isShaderMaterial&&C.lights===!0}this.getActiveCubeFace=function(){return M},this.getActiveMipmapLevel=function(){return T},this.getRenderTarget=function(){return A},this.setRenderTargetTextures=function(C,V,K){const Z=bt.get(C);Z.__autoAllocateDepthBuffer=C.resolveDepthBuffer===!1,Z.__autoAllocateDepthBuffer===!1&&(Z.__useRenderToTexture=!1),bt.get(C.texture).__webglTexture=V,bt.get(C.depthTexture).__webglTexture=Z.__autoAllocateDepthBuffer?void 0:K,Z.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(C,V){const K=bt.get(C);K.__webglFramebuffer=V,K.__useDefaultFramebuffer=V===void 0};const Rp=F.createFramebuffer();this.setRenderTarget=function(C,V=0,K=0){A=C,M=V,T=K;let Z=!0,G=null,ot=!1,xt=!1;if(C){const Mt=bt.get(C);if(Mt.__useDefaultFramebuffer!==void 0)lt.bindFramebuffer(F.FRAMEBUFFER,null),Z=!1;else if(Mt.__webglFramebuffer===void 0)Ft.setupRenderTarget(C);else if(Mt.__hasExternalTextures)Ft.rebindTextures(C,bt.get(C.texture).__webglTexture,bt.get(C.depthTexture).__webglTexture);else if(C.depthBuffer){const Ut=C.depthTexture;if(Mt.__boundDepthTexture!==Ut){if(Ut!==null&&bt.has(Ut)&&(C.width!==Ut.image.width||C.height!==Ut.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");Ft.setupDepthRenderbuffer(C)}}const Ot=C.texture;(Ot.isData3DTexture||Ot.isDataArrayTexture||Ot.isCompressedArrayTexture)&&(xt=!0);const kt=bt.get(C).__webglFramebuffer;C.isWebGLCubeRenderTarget?(Array.isArray(kt[V])?G=kt[V][K]:G=kt[V],ot=!0):C.samples>0&&Ft.useMultisampledRTT(C)===!1?G=bt.get(C).__webglMultisampledFramebuffer:Array.isArray(kt)?G=kt[K]:G=kt,w.copy(C.viewport),P.copy(C.scissor),U=C.scissorTest}else w.copy(Y).multiplyScalar(I).floor(),P.copy(et).multiplyScalar(I).floor(),U=z;if(K!==0&&(G=Rp),lt.bindFramebuffer(F.FRAMEBUFFER,G)&&Z&&lt.drawBuffers(C,G),lt.viewport(w),lt.scissor(P),lt.setScissorTest(U),ot){const Mt=bt.get(C.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_CUBE_MAP_POSITIVE_X+V,Mt.__webglTexture,K)}else if(xt){const Mt=V;for(let Ot=0;Ot<C.textures.length;Ot++){const kt=bt.get(C.textures[Ot]);F.framebufferTextureLayer(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0+Ot,kt.__webglTexture,K,Mt)}}else if(C!==null&&K!==0){const Mt=bt.get(C.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,Mt.__webglTexture,K)}S=-1},this.readRenderTargetPixels=function(C,V,K,Z,G,ot,xt,St=0){if(!(C&&C.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Mt=bt.get(C).__webglFramebuffer;if(C.isWebGLCubeRenderTarget&&xt!==void 0&&(Mt=Mt[xt]),Mt){lt.bindFramebuffer(F.FRAMEBUFFER,Mt);try{const Ot=C.textures[St],kt=Ot.format,Ut=Ot.type;if(!Tt.textureFormatReadable(kt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Tt.textureTypeReadable(Ut)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}V>=0&&V<=C.width-Z&&K>=0&&K<=C.height-G&&(C.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+St),F.readPixels(V,K,Z,G,Ct.convert(kt),Ct.convert(Ut),ot))}finally{const Ot=A!==null?bt.get(A).__webglFramebuffer:null;lt.bindFramebuffer(F.FRAMEBUFFER,Ot)}}},this.readRenderTargetPixelsAsync=async function(C,V,K,Z,G,ot,xt,St=0){if(!(C&&C.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Mt=bt.get(C).__webglFramebuffer;if(C.isWebGLCubeRenderTarget&&xt!==void 0&&(Mt=Mt[xt]),Mt)if(V>=0&&V<=C.width-Z&&K>=0&&K<=C.height-G){lt.bindFramebuffer(F.FRAMEBUFFER,Mt);const Ot=C.textures[St],kt=Ot.format,Ut=Ot.type;if(!Tt.textureFormatReadable(kt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Tt.textureTypeReadable(Ut))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const Yt=F.createBuffer();F.bindBuffer(F.PIXEL_PACK_BUFFER,Yt),F.bufferData(F.PIXEL_PACK_BUFFER,ot.byteLength,F.STREAM_READ),C.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+St),F.readPixels(V,K,Z,G,Ct.convert(kt),Ct.convert(Ut),0);const ae=A!==null?bt.get(A).__webglFramebuffer:null;lt.bindFramebuffer(F.FRAMEBUFFER,ae);const Re=F.fenceSync(F.SYNC_GPU_COMMANDS_COMPLETE,0);return F.flush(),await tm(F,Re,4),F.bindBuffer(F.PIXEL_PACK_BUFFER,Yt),F.getBufferSubData(F.PIXEL_PACK_BUFFER,0,ot),F.deleteBuffer(Yt),F.deleteSync(Re),ot}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(C,V=null,K=0){const Z=Math.pow(2,-K),G=Math.floor(C.image.width*Z),ot=Math.floor(C.image.height*Z),xt=V!==null?V.x:0,St=V!==null?V.y:0;Ft.setTexture2D(C,0),F.copyTexSubImage2D(F.TEXTURE_2D,K,0,0,xt,St,G,ot),lt.unbindTexture()};const Cp=F.createFramebuffer(),wp=F.createFramebuffer();this.copyTextureToTexture=function(C,V,K=null,Z=null,G=0,ot=null){ot===null&&(G!==0?(Na("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),ot=G,G=0):ot=0);let xt,St,Mt,Ot,kt,Ut,Yt,ae,Re;const me=C.isCompressedTexture?C.mipmaps[ot]:C.image;if(K!==null)xt=K.max.x-K.min.x,St=K.max.y-K.min.y,Mt=K.isBox3?K.max.z-K.min.z:1,Ot=K.min.x,kt=K.min.y,Ut=K.isBox3?K.min.z:0;else{const Zn=Math.pow(2,-G);xt=Math.floor(me.width*Zn),St=Math.floor(me.height*Zn),C.isDataArrayTexture?Mt=me.depth:C.isData3DTexture?Mt=Math.floor(me.depth*Zn):Mt=1,Ot=0,kt=0,Ut=0}Z!==null?(Yt=Z.x,ae=Z.y,Re=Z.z):(Yt=0,ae=0,Re=0);const fe=Ct.convert(V.format),zt=Ct.convert(V.type);let be;V.isData3DTexture?(Ft.setTexture3D(V,0),be=F.TEXTURE_3D):V.isDataArrayTexture||V.isCompressedArrayTexture?(Ft.setTexture2DArray(V,0),be=F.TEXTURE_2D_ARRAY):(Ft.setTexture2D(V,0),be=F.TEXTURE_2D),F.pixelStorei(F.UNPACK_FLIP_Y_WEBGL,V.flipY),F.pixelStorei(F.UNPACK_PREMULTIPLY_ALPHA_WEBGL,V.premultiplyAlpha),F.pixelStorei(F.UNPACK_ALIGNMENT,V.unpackAlignment);const ee=F.getParameter(F.UNPACK_ROW_LENGTH),Nn=F.getParameter(F.UNPACK_IMAGE_HEIGHT),tr=F.getParameter(F.UNPACK_SKIP_PIXELS),On=F.getParameter(F.UNPACK_SKIP_ROWS),ea=F.getParameter(F.UNPACK_SKIP_IMAGES);F.pixelStorei(F.UNPACK_ROW_LENGTH,me.width),F.pixelStorei(F.UNPACK_IMAGE_HEIGHT,me.height),F.pixelStorei(F.UNPACK_SKIP_PIXELS,Ot),F.pixelStorei(F.UNPACK_SKIP_ROWS,kt),F.pixelStorei(F.UNPACK_SKIP_IMAGES,Ut);const Me=C.isDataArrayTexture||C.isData3DTexture,Kn=V.isDataArrayTexture||V.isData3DTexture;if(C.isDepthTexture){const Zn=bt.get(C),ln=bt.get(V),Sn=bt.get(Zn.__renderTarget),Ul=bt.get(ln.__renderTarget);lt.bindFramebuffer(F.READ_FRAMEBUFFER,Sn.__webglFramebuffer),lt.bindFramebuffer(F.DRAW_FRAMEBUFFER,Ul.__webglFramebuffer);for(let _o=0;_o<Mt;_o++)Me&&(F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,bt.get(C).__webglTexture,G,Ut+_o),F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,bt.get(V).__webglTexture,ot,Re+_o)),F.blitFramebuffer(Ot,kt,xt,St,Yt,ae,xt,St,F.DEPTH_BUFFER_BIT,F.NEAREST);lt.bindFramebuffer(F.READ_FRAMEBUFFER,null),lt.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else if(G!==0||C.isRenderTargetTexture||bt.has(C)){const Zn=bt.get(C),ln=bt.get(V);lt.bindFramebuffer(F.READ_FRAMEBUFFER,Cp),lt.bindFramebuffer(F.DRAW_FRAMEBUFFER,wp);for(let Sn=0;Sn<Mt;Sn++)Me?F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,Zn.__webglTexture,G,Ut+Sn):F.framebufferTexture2D(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,Zn.__webglTexture,G),Kn?F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,ln.__webglTexture,ot,Re+Sn):F.framebufferTexture2D(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,ln.__webglTexture,ot),G!==0?F.blitFramebuffer(Ot,kt,xt,St,Yt,ae,xt,St,F.COLOR_BUFFER_BIT,F.NEAREST):Kn?F.copyTexSubImage3D(be,ot,Yt,ae,Re+Sn,Ot,kt,xt,St):F.copyTexSubImage2D(be,ot,Yt,ae,Ot,kt,xt,St);lt.bindFramebuffer(F.READ_FRAMEBUFFER,null),lt.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else Kn?C.isDataTexture||C.isData3DTexture?F.texSubImage3D(be,ot,Yt,ae,Re,xt,St,Mt,fe,zt,me.data):V.isCompressedArrayTexture?F.compressedTexSubImage3D(be,ot,Yt,ae,Re,xt,St,Mt,fe,me.data):F.texSubImage3D(be,ot,Yt,ae,Re,xt,St,Mt,fe,zt,me):C.isDataTexture?F.texSubImage2D(F.TEXTURE_2D,ot,Yt,ae,xt,St,fe,zt,me.data):C.isCompressedTexture?F.compressedTexSubImage2D(F.TEXTURE_2D,ot,Yt,ae,me.width,me.height,fe,me.data):F.texSubImage2D(F.TEXTURE_2D,ot,Yt,ae,xt,St,fe,zt,me);F.pixelStorei(F.UNPACK_ROW_LENGTH,ee),F.pixelStorei(F.UNPACK_IMAGE_HEIGHT,Nn),F.pixelStorei(F.UNPACK_SKIP_PIXELS,tr),F.pixelStorei(F.UNPACK_SKIP_ROWS,On),F.pixelStorei(F.UNPACK_SKIP_IMAGES,ea),ot===0&&V.generateMipmaps&&F.generateMipmap(be),lt.unbindTexture()},this.initRenderTarget=function(C){bt.get(C).__webglFramebuffer===void 0&&Ft.setupRenderTarget(C)},this.initTexture=function(C){C.isCubeTexture?Ft.setTextureCube(C,0):C.isData3DTexture?Ft.setTexture3D(C,0):C.isDataArrayTexture||C.isCompressedArrayTexture?Ft.setTexture2DArray(C,0):Ft.setTexture2D(C,0),lt.unbindTexture()},this.resetState=function(){M=0,T=0,A=null,lt.reset(),mt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Ji}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorSpace=ne._getDrawingBufferColorSpace(t),e.unpackColorSpace=ne._getUnpackColorSpace()}}const S5=[[-168,66,-157,71,-145,70,-134,69,-123,70,-111,68,-100,70,-93,69,-86,65,-94,60,-94,56,-82,53,-79,59,-78,63,-65,59,-56,52,-65,50,-69,47,-61,46,-70,43,-74,40,-76,35,-81,31,-80,25,-82,25,-84,30,-89,29,-94,30,-98,26,-97,22,-94,18,-90,19,-89,22,-86,21,-88,16,-83,15,-83,10,-78,9,-77,7,-82,8,-87,13,-94,16,-101,17,-106,22,-110,28,-114,31,-111,24,-115,26,-118,33,-121,35,-123,38,-124,42,-124,48,-122,48,-125,50,-131,54,-136,58,-146,61,-154,58,-165,54,-158,59,-166,61,-160,65],[-125,72,-119,77,-106,73,-113,70],[-112,78,-89,83,-67,83,-82,77,-99,75],[-84,73,-74,77,-62,70,-66,66,-60,63,-70,65,-76,69,-88,71],[-74,79,-58,82,-31,84,-13,80,-23,71,-40,64,-44,59,-51,62,-57,73],[-59,50,-55,52,-53,47,-59,48],[-129,51,-122,48,-126,48],[-85,23,-80,23,-74,20,-77,19],[-74,20,-68,19,-72,18],[-81,8,-74,11,-71,12,-61,10,-59,7,-52,4,-50,0,-35,-6,-35,-11,-39,-15,-41,-22,-48,-25,-50,-30,-54,-35,-58,-35,-57,-39,-64,-41,-67,-45,-66,-49,-65,-55,-71,-55,-76,-51,-74,-42,-72,-38,-70,-32,-71,-24,-70,-18,-75,-15,-81,-6,-80,1,-77,4],[-9,36,-10,43,-1,44,-5,48,2,51,7,53,9,58,11,55,13,54,22,55,28,59,24,60,22,65,17,60,13,56,5,58,6,63,16,68,28,71,41,68,37,65,44,66,54,70,65,69,69,73,85,73,101,77,112,73,120,72,132,70,141,72,151,71,162,69,177,70,180,65,171,61,166,61,160,55,156,51,156,58,162,61,151,60,133,54,141,51,139,46,131,43,129,35,126,36,124,41,119,39,122,31,120,26,116,23,108,22,109,16,106,10,100,13,103,2,100,4,97,13,93,19,88,22,81,16,77,8,73,15,69,22,64,25,58,25,51,28,47,30,51,24,56,26,59,22,51,16,44,13,39,21,35,29,34,35,29,36,26,39,35,42,38,46,34,45,29,44,28,41,22,40,23,36,18,40,14,45,12,44,18,40,15,38,10,43,4,43,-2,37],[-24,66,-17,67,-13,65,-21,63],[-7,58,-3,59,2,51,-5,50,-3,54],[-11,55,-6,55,-7,51,-11,52],[6,42,10,42,9,39],[130,31,134,35,140,37,142,43,145,45,145,42,142,40,141,35,135,33],[142,47,144,53,141,54],[121,25,120,22,122,23],[79,10,82,6,80,6],[-17,21,-11,27,-5,35,11,37,13,33,22,31,31,32,35,24,43,12,51,12,47,4,42,-2,40,-12,36,-18,35,-24,29,-31,20,-35,16,-30,12,-18,13,-8,9,-3,10,4,2,6,-8,4,-15,11,-17,16],[44,-16,50,-12,49,-19,45,-26,43,-23],[95,6,103,1,106,-6,101,-4],[106,-6,116,-8,113,-9,105,-8],[109,1,117,7,119,0,115,-4,110,-3],[120,1,124,0,122,-5,120,-3],[120,19,123,17,122,11,119,15],[122,9,127,8,125,5,122,6],[131,-1,140,-2,148,-6,151,-11,143,-8,137,-7],[113,-22,121,-18,128,-14,135,-12,141,-17,143,-10,146,-19,153,-25,151,-34,146,-39,139,-36,135,-32,130,-32,116,-35],[144,-40,149,-41,146,-44],[174,-34,179,-38,175,-42,172,-42,166,-45,170,-47,174,-44,176,-40]],C1=new Uint8Array(360*180);for(const i of S5)for(let t=-89.5;t<90;t++){const e=[];for(let n=i.length-2,s=0;s<i.length;n=s,s+=2){const o=i[s+1],r=i[n+1];o>t!=r>t&&e.push(i[s]+(i[n]-i[s])*(t-o)/(r-o))}e.sort((n,s)=>n-s);for(let n=0;n<e.length;n+=2){const s=(89.5-t)*360+180;C1.fill(1,s+Math.round(e[n]),s+Math.round(e[n+1]))}}function Ge(i,t){return t<-71+Math.sin(i*.09)*3+Math.cos(i*.17)*1.3?!0:!!C1[Math.floor((i+540)%360)+Math.floor(90-t)*360]}function el(i,t,e){const n=t+Math.sin(i*.16+t*.09)*2;return n>69||n<-58||t>59&&i<-18&&i>-56?e?16449533:13366527:n>58?e?4502674:2726528:n>15&&n<31&&i>-18&&i<59||i>114&&i<148&&n<-19&&n>-32||n>32&&n<45&&i>50&&i<107||n>26&&n<38&&i<-102&&i>-117||i<-62&&i>-71&&t<-16&&t>-28?e?16766593:16039016:n>13&&n<35&&i>58&&i<91||n>15&&n<37&&i>-18&&i<59||n<-13&&i>12&&i<40||n<-35&&i<-60?e?12963428:9879374:Math.abs(n)<14||i>99&&n<25&&n>0?e?3981167:2662244:e?9293915:6538587}const{PI:Xi,sin:vn,cos:Ri,abs:Gs,min:mf,max:E5,floor:xf,atan2:T5,hypot:A5}=Math,Oo=2*Xi/Ds,Pr=ye.smoothstep,gf=new Map;function _f(i){return gf.has(i)||gf.set(i,new Pt(i)),gf.get(i)}const Xd=[2449286,2516367,2715030,2648979],qd=[12113625,13492195,15003884,14215921],Ws=new Pt,Dc={},w1=new Float64Array(12);function nl(i){const{x:t,z:e,d:n}=i.player,s=i.escape?.bend??0,o=i.escape?.diameter??n,r=ye.lerp(Pr(o,94e4,22e5),1,s),a=ye.lerp(Pr(o,59e4,22e5),1,s),c=ye.lerp(1/Oo,6371e3,a)/n,l=(Xi*.5+T5(1.3,7.7))*r,f=ye.lerp(c,A5(77e5,13e5)/n,r),h=-e*Oo,u=i.globe?.bearing||0;return{bc:Ri(u),bs:vn(u),r:c,lon:t*Oo,lat:h,tilt:l,cx:-f*vn(l),cy:-f*Ri(l),cz:0,c:Ri(l),s:vn(l),up:vn(h),out:Ri(h),flight:r}}function P1(i,t=1){const e=i.player,n=i.earth,s=i.facing,o=s?.tilt??1.2,r=s?.lat??.63;return{r:6371e3/e.d*t,lon:(s?.lon??-2.1)+n.ry,lat:r,tilt:o,bc:s?.bc??1,bs:s?.bs??0,cx:(n.x-e.x)/e.d*t,cy:n.y/e.d*t+.42*(1-t),cz:(n.z-e.z)/e.d*t,c:Ri(o),s:vn(o),up:vn(r),out:Ri(r),flight:1}}function D1(i,t,e,n,s,o){const{s:r,c:a,up:c,out:l,bc:f,bs:h}=i,u=-t*l,d=s*e*l+n*c,m=n*e*l-s*c,g=e*f-t*c*h,x=t*s*f+(s*e*c-n*l)*h,p=t*n*f+(n*e*c+s*l)*h;return o[0]=g*a+r*u,o[1]=-g*r+a*u,o[2]=-t*c*f-e*h,o[3]=x*a+r*d,o[4]=-x*r+a*d,o[5]=(s*e*c-n*l)*f-t*s*h,o[6]=p*a+r*m,o[7]=-p*r+a*m,o[8]=(n*e*c+s*l)*f-t*n*h,o[9]=i.cx+i.r*o[3],o[10]=i.cy+i.r*o[4],o[11]=i.cz+i.r*o[5],o}function I1(i,t,e,n=w1){const s=t*Oo-i.lon,o=-e*Oo;return D1(i,vn(s),Ri(s),vn(o),Ri(o),n)}function L1(i,t,e,n,s,o){const r=t.globe?.grid??t.chart,a=n.position,{r:c,cx:l,cy:f,cz:h}=e,u=a.x-l,d=a.y-f,m=a.z-h,g=n.projectionMatrix.elements,x=n.matrixWorldInverse.elements,p=c>55?16:c>27?8:c>13?4:c>6.7?2:1,_=120*p,v=Xi/_,b=v*c,y=p===1?1:Pr(c,p===2?6.7:13,p===2?9:18),M=mf(b*p,.09*c),T=t.terrain,A=o?.blend||0,S=o?.player,E=new Float64Array(2*_),w=new Float64Array(2*_);for(let U=0;U<2*_;U++){const B=(U+.5)*v-Xi-e.lon;E[U]=vn(B),w[U]=Ri(B)}const P=w1;i.frame=P;for(let U=0;U<_;U++){const B=Xi/2-(U+.5)*v,H=Ri(B),L=vn(B),N=xf(U/p)*240;if(c>12&&L*e.up+H*Gs(e.out)<1-185/(c*c))continue;const I=H<.12?p:H<.33?mf(p,2):1,O=b*(H+v*.56)*1.025*I;for(let W=0;W<2*_;W+=I){const Y=E[W],et=w[W];if(c>12&&H*et*e.out+L*e.up<1-185/(c*c)||(D1(e,Y,et,L,H,P),u*P[3]+d*P[4]+m*P[5]<c-.55||Gs(P[9])>12||P[11]>10||P[11]<-15))continue;const q=-(x[6]*P[10]+x[10]*P[11]+x[14]),rt=.6+1.35*M;if(Gs(P[9])>q/g[0]+rt||Gs(x[5]*P[10]+x[9]*P[11]+x[13])>q/g[5]+rt)continue;const j=xf(W/p),J=r?.[N+j],ft=(W+.5)*v-Xi;let gt=Math.imul(j+37,1492356589)^Math.imul(xf(U/p)+127,2122675889);gt=Math.imul(gt^gt>>>16,2246822507),gt=(gt^gt>>>13)>>>0;const _t=(W*271^U*373)&7,It=((gt&7)+y*(_t-3.5)*.23)/7,te=r?!J||J.reef:!Ge(ft*180/Xi,B*180/Xi),F=J?.owner.dead;let $t,Lt;if(F){const lt=t.globe?Pr(t.t-(J.submerged??1/0),0,.64):J.submerged!==void 0?1:0;Lt=M*((lt-1)*.19+.015*It),$t=lt<.17?6769984:lt<.66?7645357:Xd[gt&3]}else if(te){const lt=vn(j*.86+U/p*.38+s*.73);$t=J?.rgb??(Gs(B)>1.34?qd:Xd)[gt&3],Lt=M*(.021*lt+.017*It)}else $t=J?.rgb??el(ft*180/Xi,B*180/Xi,(gt&3)>1),Lt=M*(.119+.125*It);if(T&&(T.cuts.size||T.waves.size)){const lt=T.depth(ft/Oo,-B/Oo)/t.player.d;lt&&(Lt-=mf(lt,.35*M),$t=te?1397621:7820355)}if(Ws.copy(_f($t)).multiplyScalar(.91+.115*It),o){const lt=Pr(A+.025*(Gs(P[9])+Gs(P[11]))+.065*(It-.5),.16,1);if(lt<1){o.terrain.sample(S.x+S.d*P[9]/o.mx,S.z+S.d*P[11]/o.mz,S.d,Dc);const Qt=Dc.water?.009*vn(W*.4+U*.76+1.4*s):0;Lt=ye.lerp(E5(-.42*M,Dc.h)+Qt,Lt,lt);const bt=_f(Dc.rgb),Ft=.89+.14*It+.027*_t;Ws.r=Ws.r*lt+bt.r*Ft*(1-lt),Ws.g=Ws.g*lt+bt.g*Ft*(1-lt),Ws.b=Ws.b*lt+bt.b*Ft*(1-lt)}}const Tt=.6*M+Lt;if(i.cube(0,Lt-Tt*.5,0,O,Tt,b*1.027,Ws),p===1&&Gs(B)<1.15&&(gt&15)<10){const lt=ft+.006*s;if(vn(B*22+3*vn(lt*6+B*3)+.75*vn(lt*15))>.78&&Ri(lt*4+B*5)>.13&&c<6.4){const bt=(1-Pr(c,3.5,6.4))*b;i.cube(0,.39*M,0,bt*H*1.22,bt*.16,bt*.93,_f(qd[gt&3]))}}}}i.frame=null}class R5 extends Ke{constructor(){super(new xu(1,72,48),new an({side:Mn,blending:Da,transparent:!0,depthWrite:!1,uniforms:{sun:{value:!1},power:{value:1}},vertexShader:`
        varying float falloff;
        void main(){
          vec4 p=modelViewMatrix*vec4(position,1.);
          falloff=dot(normalize(normalMatrix*normal),normalize(p.xyz));
          gl_Position=projectionMatrix*p;
        }`,fragmentShader:`
        varying float falloff;
        uniform bool sun;
        uniform float power;
        void main(){
          float t=clamp(falloff/(sun?.68:.38),0.,1.);
          vec3 tint=sun?vec3(1.,.32,.042):vec3(.19,.56,.86);
          gl_FragColor=vec4(tint,power*t*t*(sun?.84:.43));
          #include <colorspace_fragment>
        }`})),this.visible=!1}show(t,e,n,s,o=!1,r=1){this.visible=s>.001&&r>0,this.position.set(t,e,n),this.scale.setScalar((o?1.33:1.075)*s),this.material.uniforms.sun.value=o,this.material.uniforms.power.value=r}}const $d=new WeakMap,{min:Rn,max:Pn,abs:An,round:Xs,floor:ei,ceil:Yd}=Math;function C5(i){let t=1/0,e=-1/0,n=1/0,s=-1/0,o=1/0,r=-1/0;for(const l of i.parts){const f=An(l.cs),h=An(l.sn),u=(f*l.a+h*l.c)/2,d=(h*l.a+f*l.c)/2;t=Rn(t,l.x-u),e=Pn(e,l.x+u),o=Rn(o,l.z-d),r=Pn(r,l.z+d),n=Rn(n,l.y-l.b/2),s=Pn(s,l.y+l.b/2)}const a=Pn(e-t,s-n,r-o),c=Rn(e-t,s-n,r-o);return{left:t,back:o,bottom:n,long:a,short:c}}function vf(i,t){return{index:new Uint16Array(i+6),edge:[],origin:t}}function bf({index:i,edge:t}){for(let e=0;e<i.length;e++)i[e]&&(i[e]=t.length,t.push(e));return t.length-1}function w5(i,t){const e=n=>Rn(255,Pn(0,(n&255)+t));return e(i>>16)<<16|e(i>>8)<<8|e(i)}function P5(i,t,e,n){const s=t.long/e,o=vf(e,ei(t.left/s)-1.5),r=vf(e,ei(t.bottom/s)-2),a=vf(e,ei(t.back/s)-1.5),c=[];function l(p,_,v,b,y,M,T){o.index[p]=o.index[_]=1,r.index[v]=r.index[b]=1,a.index[y]=a.index[M]=1,c.push(p,_,v,b,y,M,T+1)}function f(p,_,v,b,y,M,T){const A=_-p,S=M-y,E=b-v,w=E>S*1.5,P=w?E:S;if(A<4||P<4)return;const U=Rn(n,ei(18*A*P/(e*e)));let B=T^Math.imul(p+M*271+v*37,2654435769);for(let H=0;H<U;H++){B=Math.imul(B,1664525)+1013904223>>>0;const L=1+(B&3)%Rn(4,Yd(A*.09)),N=1+(B>>3&3)%Rn(4,Yd(P*.08)),I=p+(B>>>6&511)%(A-L+1),O=(B>>>15&511)%(P-N+1),W=w5(T,(B>>>31?1:-1)*(7+(B>>>24&3)));w?l(I,I+L,v+O,v+O+N,M-1,M,W):l(I,I+L,b-1,b,y+O,y+O+N,W),n--}}for(const p of i.parts){const _=p.x/s-o.origin,v=p.y/s-r.origin,b=p.z/s-a.origin,y=p.a/(2*s),M=p.b/(2*s),T=p.c/(2*s),A=p.cs,S=p.sn,E=An(A)*y+An(S)*T,w=An(S)*y+An(A)*T,P=Rn(Xs(v-M),ei(v)),U=Pn(Xs(v+M),ei(v)+1),B=Rn(Xs(b-w),ei(b)),H=Pn(Xs(b+w),ei(b)+1),L=typeof p.color=="number"?p.color:parseInt(p.color.slice(1),16);if(An(S)<1e-6||An(A)<1e-6){const Y=Rn(Xs(_-E),ei(_)),et=Pn(Xs(_+E),ei(_)+1);l(Y,et,P,U,B,H,L),n&&f(Y,et,P,U,B,H,L);continue}const N=Pn(y,.5*(An(A)+An(S))),I=Pn(T,.5*(An(A)+An(S))),O=N/An(A),W=I/An(S);for(let Y=B;Y<H;Y++){const et=Y+.5-b,z=_+et*S/A,q=_-et*A/S,rt=Pn(z-O,q-W),j=Rn(z+O,q+W);if(j<=rt)continue;const J=ei((j+rt)*.5);l(Rn(Xs(rt),J),Pn(Xs(j),J+1),P,U,Y,Y+1,L)}}const h=bf(o),u=bf(r),d=bf(a),m=h*d,g=new Uint32Array(m*u);for(let p=0;p<c.length;p+=7){const _=o.index[c[p]],v=o.index[c[p+1]],b=r.index[c[p+2]],y=r.index[c[p+3]],M=a.index[c[p+4]],T=a.index[c[p+5]];for(let A=b;A<y;A++)for(let S=M;S<T;S++){const E=A*m+S*h;g.fill(c[p+6],E+_,E+v)}}const x=[];for(let p=0;p<u;p++)for(let _=0;_<d;_++){const v=p*m+_*h;for(let b=0;b<h;){const y=g[v+b];if(!y){b++;continue}let M=b+1,T=_+1,A=p+1;for(;M<h&&g[v+M]===y;)M++;t:for(;T<d;T++){const S=p*m+T*h;for(let E=b;E<M;E++)if(g[S+E]!==y)break t}t:for(;A<u;A++)for(let S=_;S<T;S++){const E=A*m+S*h;for(let w=b;w<M;w++)if(g[E+w]!==y)break t}for(let S=p;S<A;S++)for(let E=_;E<T;E++){const w=S*m+E*h;g.fill(0,w+b,w+M)}x.push({x:((o.edge[b]+o.edge[M])*.5+o.origin)*s,y:((r.edge[p]+r.edge[A])*.5+r.origin)*s,z:((a.edge[_]+a.edge[T])*.5+a.origin)*s,a:(o.edge[M]-o.edge[b])*s,b:(r.edge[A]-r.edge[p])*s,c:(a.edge[T]-a.edge[_])*s,color:y-1,cs:1,sn:0}),b=M}}return{parts:x,pitch:s,extent:i.extent+s,top:i.top+s,bottom:i.bottom-s}}function Ih(i,t){let e=$d.get(i);if(!e){const a=i.parts[0],c=i.lattice||i.parts.length>300&&a.a===a.b&&a.b===a.c&&i.parts[1].a===a.a&&i.parts[2].a===a.a,l=Pn(2*i.extent,i.top-i.bottom),f=i.lattice?.01:c?a.a:l/16;e={native:c,raw:{parts:i.parts,extent:i.extent,top:i.top,bottom:i.bottom,pitch:f},levels:[]},$d.set(i,e)}if(e.native||t<30||!i.parts.length)return e.raw;const n=Rn(9,ei(Math.log2(t/30)*3));if(e.levels[n])return e.levels[n];const s=e.bounds??=C5(i);let o=[17,21,25,29,33,39,45,51,57,63][n];i.parts.length>=70&&(o=Pn(o,61)),i.parts.length>=300&&s.short*9<s.long&&(o=195);const r=[0,1,1,2,3,5,6,8,10,12][n];return e.levels[n]=P5(i,s,o,r)}const{sin:De,cos:Bo,PI:eo,min:U1,max:D5}=Math,Lh=ye.smoothstep,vu=[16741660,16751399,16761671,16769930].map(i=>new Pt(i)),z1=[4487063,7648973,10861438,15591624].map(i=>new Pt(i)),jd=new Pt(16764534);function F1(i,t,e,n,s,o,r){t.show(e,n,s,o,!0),i.glow=1.8;for(let a=0;a<19;a++){const c=a*2.4+r*.068,l=.37*De(a*9.3+r*.16),f=.027+.1*(.5+.5*De(r*1.06+a*45));for(let h=0;h<21;h++){const u=h/20,d=c+(u-.5)*.178,m=o*(.013+.006*De(h+r*3.2)),g=o*(.98+f*De(u*eo)),x=Bo(d)*g,p=De(d)*g;i.cube(e+x*Bo(l),n+p,s+x*De(l),m,m,m,vu[(h+a)%3])}}i.glow=0}function I5(i,t,e,n){const s=e.player,o=s.d,r=U1(1,t.size/o),a=t.earth||t.goal,c=t.goal?1.85:t.earth?1.52:.135+.235*r+(t.partial?.08:0),l={ratio:r,name:t.name,earth:t.earth,goal:t.goal,partial:t.partial,age:0,duration:c,ink:null};if(a||i.debris.eat(t,n,e),!(r<.048)){(i.hits.length<36||a||r>.55)&&i.hits.push(l);for(const f of n||[t]){if(!a&&i.swallow.length>=90)break;if(f.hidden||f.terrain||o>f.max||o<f.min)continue;let h=f.m;for(;h.far&&o>=h.farAt;)h=h.far;if(!h.parts.length||h.extent*f.scale<.012*o)continue;const u={m:Ih(h,h.extent*f.scale*innerHeight/(o*3.4)),x:(f.x-s.x)/o,y:(f.y-i.ground)/o,z:(f.z-s.z)/o,scale:f.scale/o,ry:f.ry,age:0,duration:c,earth:t.earth,sun:t.goal,spin:f.x>s.x?1:-1,vx:s.vx,vz:s.vz};if(t.earth&&(u.frame=P1(e)),e.globe){const d=I1(nl(e),f.x,f.z);u.x=d[9],u.y+=d[10],u.z=d[11]}l.ink||(l.ink=t.earth?z1[1]:t.goal?vu[2]:new Pt(h.parts[h.parts.length>>1].color)),i.swallow.push(u),f.kit?.rotor&&i.swallow.push({...u,m:f.kit.rotor,ry:e.t*23+f.phase})}}}function L5(i,t,e,n,s,o,r){const a=t.sun?vu:z1;i.glow=t.sun?2:1.15;for(let c=0;c<4;c++)for(let l=0;l<33;l++){const f=(l+.5)/33,h=c*eo/2+t.spin*(4.3*f+4*o),u=Lh(o,.028+f*.27,.16+f*.39)*(1-Lh(o,.58+f*.09,.78+f*.21));if(!u)continue;const d=.5*t.scale*r*(1-f)+.39*f+u*De(eo*f)*.82,m=(.016+.024*De(l*61.8+c*24)**2)*u;i.cube(e*(1-f)+d*Bo(h),n*(1-f)+.4*f+.22*d*De(h+.5),s*(1-f)+d*De(h),m,m,1.67*m,a[(l+3*c)%4],Bo(h),De(h))}i.glow=0}function U5(i,t,e){const n=i.vox;i.pop*=Math.exp(-e*12),i.recoil+=(i.pop-i.recoil)*(1-Math.exp(-e*6)),i.inhale=0;for(let s=i.swallow.length-1;s>=0;s--){const o=i.swallow[s],r=(o.age+=e)/o.duration;if(r>=1){i.swallow.splice(s,1);continue}const a=o.sun||o.earth,c=Lh(r,0,1),l=1-c*c,f=o.spin*c*(a?2.35:1.75),h=Bo(f),u=De(f),d=a?0:o.age*(1-c)*.44,m=o.x-o.vx*d,g=o.z-o.vz*d,x=a?.38*De(eo*r):0,p=(m*h+g*u+o.spin*x)*l,_=(g*h-m*u-x)*l,v=o.y*l+.415*c+De(eo*r)*(a?.21:.27);if(o.earth){const b={...o.frame,lon:o.frame.lon+.54*c,cx:p,cy:v,cz:_,r:o.frame.r*l};L1(n,t,b,i.camera,i.clock),i.air.show(p,v,_,b.r,!1,l)}else o.sun&&(F1(n,i.air,p,v,_,o.scale*l*.5,i.clock),n.glow=1.95),n.model(o.m,p,v,_,o.scale*l*(a?1:1-.24*c),o.ry+f,De(eo*c)*(a?.26:.45)),n.glow=0;a&&L5(n,o,p,v,_,r,l)}for(let s=i.hits.length-1;s>=0;s--){const o=i.hits[s],r=(o.age+=e)/o.duration,a=o.earth||o.goal;if(r<.89){i.inhale=D5(i.inhale,Math.sqrt(o.ratio)*De(r*eo));continue}i.hits.splice(s,1),i.pop=U1(1,i.pop+o.ratio*(o.partial?1.23:.86)),i.impact?.(o);const c=a?84:Math.round(o.ratio*11);for(let l=0;l<c&&i.sparks.length<220;l++){const f=l*2.4+i.clock;i.sparks.push({age:0,duration:a?1.21:.38,angle:f,r:a?1.1+l%13*.25:.32+.27*o.ratio+.16*De(l*4.12),tint:l%3&&o.ink||jd,scale:a?.078:.026+.025*o.ratio})}}n.glow=1.48;for(let s=i.sparks.length-1;s>=0;s--){const o=i.sparks[s],r=(o.age+=e)/o.duration;if(r>=1){i.sparks.splice(s,1);continue}const a=.35+Math.sqrt(r)*o.r,c=o.angle+r,l=o.scale*(1-r);n.cube(Bo(c)*a,.43+.21*De(o.angle)*a+.2*De(r*eo),De(c)*a,l,l,l*1.5,o.tint,Bo(c),De(c))}n.glow=0}function z5(){const i=new Um;return i.onBeforeCompile=t=>{t.vertexShader=`attribute float pitch; varying vec4 cells;
`+t.vertexShader.replace("#include <begin_vertex>",`
        #include <begin_vertex>
        vec3 dims=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
        cells=vec4((position+.5)*round(dims/max(pitch,.00001))-.05*normal,pitch<0.?pitch:smoothstep(.011,.036,pitch));
      `),t.fragmentShader=`varying vec4 cells;
`+t.fragmentShader.replace("#include <color_fragment>",`
        #include <color_fragment>
        if (cells.w>0.) {
          vec3 a=fract(floor(cells.xyz)*vec3(.1031,.11369,.13787)+.15);
          a+=dot(a,a.yxz+19.19);
          float grain=fract((a.x+a.y)*a.z);
          diffuseColor.rgb*=1.+cells.w*(.145*(grain-.5)-.09*step(.957,grain));
        }
      `).replace("#include <opaque_fragment>",`
        if(cells.w<0.) outgoingLight=diffuseColor.rgb*(-cells.w);
        #include <opaque_fragment>
      `)},i}class F5{scene=new Qc;camera=new uu;constructor(t){this.target=new Fi(1,1,{depthTexture:new ml(1,1),colorSpace:wn,samples:Math.min(t.capabilities.maxSamples,4)});const e=new an({depthWrite:!1,depthTest:!1,uniforms:{photo:{value:this.target.texture},depth:{value:this.target.depthTexture},lens:{value:new Te},size:{value:new qt},space:{value:!1},oldView:{value:null},mixLevel:{value:1}},vertexShader:`
        varying vec2 coord;
        void main() {
          coord=uv;
          gl_Position=vec4(position.xy,0.,1.);
        }`,fragmentShader:`
        uniform sampler2D photo, depth, oldView;
        uniform float mixLevel;
        uniform vec4 lens;
        uniform bool space;
        varying vec2 coord;

        vec3 positionAt(vec2 uv) {
          float d=texture2D(depth,uv).x;
          float z=lens.z/(1.+d*lens.w);
          return vec3((uv*2.-1.)*lens.xy,-1.)*z;
        }
        float random(vec2 p) {
          return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));
        }
        float occlusion(vec3 pos, float noise) {
          vec3 normal=normalize(cross(dFdx(pos),dFdy(pos)));
          float theta=noise*6.283;
          vec2 dir=vec2(cos(theta),sin(theta));
          vec2 radius=-.14/(lens.xy*pos.z);
          float sum=0.;
          for (int i=0;i<12;i++) {
            dir=mat2(-.73737,-.67549,.67549,-.73737)*dir;
            float q=(float(i)+1.)*.08333;
            vec2 uv=coord+dir*radius*(.09+.91*q*q);
            vec3 diff=positionAt(uv)-pos;
            float dist2=dot(diff,diff);
            float up=dot(diff,normal)*inversesqrt(.00005+dist2);
            sum+=max(0.,up-.055)*max(0.,1.-dist2*4.);
          }
          return max(.42,1.-sum*.119);
        }
        void main() {
          vec4 tex=texture2D(photo,coord);
          vec3 pos=positionAt(coord);
          float n=random(gl_FragCoord.xy);
          float ao=occlusion(pos,n);
          vec3 col=sqrt(max(vec3(0.),tex.rgb*ao));
          float lum=dot(col,vec3(.24,.63,.13));
          // Warm late sun, restrained pigments and cooler open shadows.
          col=mix(vec3(lum),col,space?.85:.70);
          col*=vec3(.985,.965,.917);
          col+=vec3(.018,.036,.050)*(1.-lum);
          vec2 edge=coord*2.-1.;
          col*=1.-.056*dot(edge,edge);
          col+=(n-.5)*.014;
          gl_FragColor=vec4(col*col,tex.a);
          if(mixLevel<1.) {
            // The distant landscape resolves first. Both views advance
            // under the same heading and zoom while the two scales overlap.
            float zone=length(edge)*.46;
            float fade=smoothstep(0.,.28,mixLevel*.98+zone-.70);
            gl_FragColor=mix(texture2D(oldView,coord),gl_FragColor,fade);
          }
          #include <colorspace_fragment>
        }`});this.uniforms=e.uniforms,this.scene.add(new Ke(new Zo(2,2),e))}resize(t){const e=t.getDrawingBufferSize(this.uniforms.size.value);this.target.setSize(e.x,e.y),this.history?.setSize(e.x,e.y)}render(t,e,n,s,o=1){const{near:r,far:a,aspect:c,fov:l}=n,f=Math.tan(l*Math.PI/360);this.uniforms.lens.value.set(f*c,f,r,r/a-1),this.uniforms.space.value=s,t.setRenderTarget(this.target),t.clear(),t.render(e,n),o<0&&!this.history&&(this.history=new Fi(this.target.width,this.target.height,{depthBuffer:!1,colorSpace:wn})),this.uniforms.mixLevel.value=o<0?1:o,this.uniforms.oldView.value=o>=0&&o<1?this.history.texture:null,t.setRenderTarget(o<0?this.history:null),t.clear(),t.render(this.scene,this.camera),t.setRenderTarget(null)}}const N5=Math.PI*2,ua=256,Kd={gravity:13,bounce:.44,drag:.45,thick:.78,speed:1},Uh={soil:{gravity:14,bounce:.29,drag:.83,thick:.86,speed:.94},grass:{gravity:12,bounce:.26,drag:1.1,thick:.59,speed:.98},cloth:{gravity:6,bounce:.12,drag:2.6,thick:.32,speed:.72},paint:{gravity:9,bounce:.26,drag:1.8,thick:.34,speed:.83},water:{gravity:14,bounce:0,drag:.72,thick:1.2,speed:1.1},asphalt:{gravity:15,bounce:.48,drag:.34,thick:.52,speed:1},stone:{gravity:16,bounce:.53,drag:.3,thick:.79,speed:1.08},sand:{gravity:13,bounce:.17,drag:1.2,thick:.88,speed:.86}};function qc(i,t,e){return i.terrain?i.terrain.floorAt(t,e,i.player.d):i.height(t,e)}class O5{chips=Array.from({length:ua},()=>({color:new Pt}));sectors=Array.from({length:8},()=>({hits:0}));constructor(){this.reset()}reset(){this.count=0,this.groundBudget=9,this.objectBudget=35,this.random=jn(13179);for(const t of this.sectors)t.hits=0}burst(t,e,n,s,o,r,a){if(this.count>=ua||s<=0)return;const c=a.player,l=t-c.x,f=n-c.z;if(l*l+f*f>2.56*c.d*c.d)return;const h=(l<0?4:0)+(f<0?2:0)+(Math.abs(l)<Math.abs(f)?1:0),u=this.sectors[h];++u.hits>1&&this.random()*u.hits>=1||(u.x=t,u.y=e,u.z=n,u.pitch=s,u.color=o,u.kind=r)}groundChips(t){const e=this.random,n=t.player,s=n.d,o=Math.floor(e()*8);for(let r=0;r<8;++r){const a=this.sectors[(o+r*5)%8];if(!a.hits||(a.hits=0,this.groundBudget<1||this.count>=ua-24))continue;const c=Uh[a.kind]??Kd,l=Math.min(.26*s,a.pitch),f=Math.atan2(a.z-n.z,a.x-n.x),h=Math.min(3,Math.floor(this.groundBudget)),u=Math.max(a.y+.44*l,t.height(a.x,a.z)-l*.4);for(let d=0;d<h;d++){const m=(r+d)%2?-1:1,g=f+m*(.43+e()*1.38),x=a.x+(e()-.5)*l,p=a.z+(e()-.5)*l,_=Math.max(.021*s,Math.min(.092*s,l*(.22+e()*.42))),v=c===Uh.water&&e()<.35?12711935:a.color;this.launch(t,x,u,p,g,_,v,c,e()<.37),this.groundBudget--}}}eat(t,e,n){const s=n.player,o=s.d,r=this.random,a=Math.min(1,t.size/o);if(a<.075||!t.goal&&this.objectBudget<1||this.count>=ua)return;const c=Math.min(ua-this.count,t.goal?32:Math.min(Math.floor(this.objectBudget),Math.ceil(1+a*10+(e?6:0))));for(let l=0;l<c;l++){const f=e?.length?e[Math.floor((l+r())*e.length/c)]:t;if(f.hidden||o<f.min||o>f.max)continue;let h=f.m;for(;h.far&&o>=h.farAt;)h=h.far;if(!h.parts.length)continue;const u=h.parts[Math.floor(r()*h.parts.length)],d=(r()-.5)*u.a,m=(r()-.5)*u.c,g=u.x+d*u.cs+m*u.sn,x=u.z+m*u.cs-d*u.sn,p=Math.cos(f.ry),_=Math.sin(f.ry),v=f.x+f.scale*(g*p+x*_),b=f.z+f.scale*(x*p-g*_),y=f.y+f.scale*(u.y+u.b*(.5-r()*.6)),M=o*(.026+.061*a)*(.68+r()*.56),T=Math.atan2(b-s.z,v-s.x)+(r()-.5)*3.85;this.launch(n,v,y,b,T,M,u.color,Kd,r()<(n.ground===null?.72:.48)),t.goal||this.objectBudget--}}launch(t,e,n,s,o,r,a,c,l){const f=this.chips[this.count++],h=this.random,u=t.player,d=u.d,m=d*c.speed*(1.13+h()*1.52);f.x=e,f.y=n,f.z=s,f.vx=m*Math.cos(o)+.14*d*(u.vx??0),f.vz=m*Math.sin(o)+.14*d*(u.vz??0),f.vy=d*c.speed*(1.84+h()*1.88),f.d=d,f.width=r,f.height=r*c.thick*(.75+.43*h()),f.depth=r*(.72+.52*h()),f.angle=h()*N5,f.spin=(h()-.5)*26,f.material=c,f.color.set(a).multiplyScalar(.69+h()*.47),f.age=0,f.pull=l?.12+h()*.16:1/0,f.life=l?f.pull+.24+h()*.15:.77+h()*.45,f.bounces=0,t.ground!==null&&(f.y=Math.max(n,qc(t,e,s)+.5*f.height))}draw(t,e,n,s){const o=e.player,r=o.d;this.groundBudget=Math.min(9,this.groundBudget+s*106),this.objectBudget=Math.min(35,this.objectBudget+s*132),this.groundChips(e);const a=Math.max(1,Math.ceil(s*50));for(let c=this.count-1;c>=0;--c){const l=this.chips[c],f=l.age,h=f+s;if(h>=l.life||l.width<r*.006){this.chips[c]=this.chips[--this.count],this.chips[this.count]=l;continue}if(l.age=h,f<l.pull){const x=(Math.min(h,l.pull)-f)/a;for(let p=0;p<a;++p)B5(l,e,x)}let u=(l.x-o.x)/r,d=(l.y-n)/r,m=(l.z-o.z)/r,g=Math.min(1,(l.life-h)*6.8)/r;if(h>l.pull){const x=(h-l.pull)/(l.life-l.pull),p=x*x,_=p*3.6,v=Math.cos(_),b=Math.sin(_),y=u+.095*x*l.vx/r,M=m+.095*x*l.vz/r;u=(y*v+M*b)*(1-p),m=(M*v-y*b)*(1-p),d+=(.46-d)*x+.32*Math.sin(Math.PI*x),g*=1-.49*p}l.angle+=l.spin*s,t.cube(u,d,m,l.width*g,l.height*g,l.depth*g,l.color,Math.cos(l.angle),Math.sin(l.angle))}}}function B5(i,t,e){const n=i.material,s=1-n.drag*e,o=i.x+i.vx*e,r=i.z+i.vz*e;if(i.vx*=s,i.vz*=s,t.ground===null){i.x=o,i.z=r,i.y+=e*i.vy;return}const a=qc(t,o,r),c=i.height*.5;a>i.y+c?(qc(t,o,i.z)>i.y+c?i.vx*=-.47:i.vz*=-.47,i.spin*=-.63):(i.x=o,i.z=r);const l=(a>i.y+c?qc(t,i.x,i.z):a)+c,f=i.d*n.gravity;if(i.y+=e*(i.vy-.5*f*e),i.vy-=f*e,!(i.y>=l)&&(i.y=l,!(i.vy>=0))){if(n===Uh.water){i.life=Math.min(i.life,i.age+.066),i.vy=0;return}if(++i.bounces>2||-i.vy<i.d*.68)i.vx=0,i.vy=0,i.vz=0,i.spin=0,i.life=Math.min(i.life,i.age+.22);else{const h=i.spin*.016,u=i.vx;i.vy*=-n.bounce,i.vx=.63*u+h*i.vz,i.vz=.63*i.vz-h*u,i.spin*=-.55}}}const{sin:En,cos:Hi,min:k5,max:H5,PI:Zd}=Math,zs=(i,t=1)=>new Pt(i).multiplyScalar(t),V5=[4472640,5919568,7301217,8222833,10986138].map(i=>zs(i)),Jd=zs(11914960),G5=zs(14802123),W5=zs(11903625),Mf=zs(16774871,3),yf=zs(16741666,2.2),Sf=zs(16756029,2),X5=zs(16723226,2),q5=zs(2525695,2.6),Qd=[-1,1];class $5 extends _1{constructor(){const t=new pi;for(const[e,n]of[["position",3],["power",3],["width",1]])t.setAttribute(e,new $n(new Float32Array(160*n),n).setUsage(Zs));super(t,new an({uniforms:{halfPixels:{value:1}},blending:Da,depthWrite:!1,transparent:!0,vertexShader:`
        attribute vec3 power;
        attribute float width;
        uniform float halfPixels;
        varying vec3 vPower;
        void main(){
          vec4 mv=modelViewMatrix*vec4(position,1.);
          gl_Position=projectionMatrix*mv;
          gl_PointSize=clamp(halfPixels*projectionMatrix[1][1]*width/-mv.z,1.,164.);
          vPower=power;
        }`,fragmentShader:`
        varying vec3 vPower;
        void main(){
          vec2 p=gl_PointCoord*2.-1.;
          float d=dot(p,p);
          gl_FragColor=vec4(vPower, max(0.,1.-d)*(.69*exp(-d*7.)+.31*exp(-d*2.4)));
          #include <colorspace_fragment>
        }`})),this.frustumCulled=!1,this.n=0}shine(t,e,n,s,o,r){const a=this.geometry.attributes;this.n>=a.width.count||(a.position.setXYZ(this.n,t,e,n),a.power.setXYZ(this.n,o.r*r,o.g*r,o.b*r),a.width.setX(this.n++,s))}flush(t,e){if(this.rotation.y=t.yaw,this.material.uniforms.halfPixels.value=e*.5,this.visible=this.n>0,this.geometry.setDrawRange(0,this.n),this.visible)for(const n of Object.values(this.geometry.attributes))n.needsUpdate=!0;this.n=0}}class Y5{halos=new $5;constructor(t){t.add(this.halos)}equipment(t,e,n,s,o,r,a,c){const l=n.kit;if(l.rotor&&t.model(l.rotor,s,o,r,a,e.t*(c?23:6)+n.phase),l.flashA){const f=En(c?9.7*e.t+n.phase:n.phase),h=f>0;t.model(h?l.flashA:l.flashB,s,o,r,a,n.ry);const u=(h?-1:1)*(l.rotor?.9:.53)*a,d=h?X5:q5;this.halos.shine(s+Hi(n.ry)*u,o+(l.rotor?3.81:2.27)*a,r-En(n.ry)*u,k5(.79,4.6*a),d,c?.16+.41*f*f:.2)}if(l.rotor){const f=a*(n.kind==="heli"?5.39:4.13);this.halos.shine(s+En(n.ry)*f,o+.31*f,r+Hi(n.ry)*f,f*.9,Mf,.35)}if(n.spec.wing){const f=n.size/e.player.d;this.halos.shine(s-En(n.ry)*f*.59,o+.095*f,r-Hi(n.ry)*f*.59,.51*f,yf,.62)}}trails(t,e,n,s){const{x:o,z:r,d:a}=e.player,c=n.spec.wing,l=n.kind==="ship",f=n.size/a;if(!(f<.05||n.trail.length<2||n.spec.rotor||n.spec.foot))for(let h=n.trail.length-1;h>=1;h--){const u=n.trail[h],d=n.trail[h-1],m=e.t-u.t,g=(u.x-o)/a,x=(u.z-r)/a,p=(u.y-s)/a,_=Hi(u.ry),v=En(u.ry);if(c){const b=m/.55;if(b>=1)break;const y=(u.x-d.x)/a,M=(u.z-d.z)/a,T=Math.hypot(y,M),A=f*(.061-.048*b);for(const S of Qd){const E=f*S*(.24+.12*b);t.cube(g-y*.5-v*f*.52+_*E,p+.103*f,x-M*.5-_*f*.52-v*E,A,A*.88,T*(1-.67*b),h%4?Jd:G5,_,v)}}else if(l)for(const b of Qd){const y=f*b*(.12+m*.45),M=f*H5(.008,.058-.075*m);t.cube(g+_*y-v*f*.37,p+.01,x-v*y-_*f*.37,M,M*.5,M*2.6,Jd,_,v)}else{if(m>.4||Math.hypot(u.x-d.x,u.z-d.z)<.004*a)continue;const b=(h%2?1:-1)*f*.19,y=f*.092*(1-m*2.46);t.cube(g+_*b-v*f*.46,p+m*f*.42,x-v*b-_*f*.46,y,y,y,W5)}}}signals(t,e,n,s){const{x:o,z:r,d:a}=e.player,c=e.response;for(const l of c.shots){const f=(e.t-l.start)/l.duration,h=l.energy,u=(l.x-o)/a,d=(l.y-n)/a,m=(l.z-r)/a,g=Math.atan2(u,m),x=En(g),p=Hi(g);for(let _=0;_<(s?6:2);_++){const v=f-_*.042;if(v<0)break;const b=En(Zd*v),y=b*l.curve,M=u*(1-v)+.46*v*x+p*y,T=m*(1-v)+.46*v*p-x*y,A=d*(1-v)+v*.47+b*.44,S=(.019+.052*h)*(1-.148*_);t.cube(M,A,T,S,S,S,_<2?Mf:Sf,p,x),_||this.halos.shine(M,A,T,S*5.3,Sf,s?.56:.22)}}for(const l of c.sparks){const f=(e.t-l.start)/.34;for(let h=0;h<10;h++){const u=l.a+(h-5)*.075+2.46*f,d=.56+f*(.21+.28*En(h*2.17)),m=(1-f)*(.03+.035*l.energy);t.cube(En(u)*d,.39+f*(.33+.39*Hi(h*3))-f*f*.28,Hi(u)*d,m,m,m,h%3===0?Mf:Sf)}}}collapse(t,e,n){const s=e.player,o=s.d;for(const r of e.response.smoke){const a=e.t-r.start,c=r.size/o,l=(r.x-s.x)/o,f=(r.z-s.z)/o;if(c<.05||l*l+f*f>64)continue;const h=(r.y-n)/o;for(let u=0;u<20;u++){const d=(a-u*.052)/2.1;if(d<=0||d>=1)continue;const m=u*2.4+r.seed,g=(.18+.39*d)*c,x=Hi(m)*g+(d*d+.35*d)*c,p=h+c*(d*1.91+.07+.14*Hi(u*1.71)),_=(.17+.072*En(u*.7))*c*En(Zd*Math.sqrt(d));t.cube(l+x,p,f+En(m)*g,_*1.21,_,_,V5[Math.floor(d*4.99)])}if(a<.54){this.halos.shine(l,h+c*.18,f,c*1.35,yf,.39*(1-a/.54));for(let u=0;u<6;u++){const d=u*2.4+r.seed,m=c*.074*(1-a/.54);t.cube(l+Hi(d)*c*.36,h+c*(.1+a*(u%3+.6)),f+En(d)*c*.36,m,m,m,yf)}}}}draw(t,e,n,s,o){const r=e.response;if(r&&r.region<3&&!e.finished&&!e.escape?.airborne){r.crowd?.draw(t,e,n,o);for(const a of r.units)!a.dead&&!a.hidden&&this.trails(t,e,a,n);this.collapse(t,e,n),this.signals(t,e,n,o)}this.halos.flush(e,s)}}const zh=new xo;function qs(i,t,e,n,s,o,r,a){const c=new Ke(zh,new zr({color:t}));return c.position.set(e,n,s),c.scale.set(o,r,a),i.add(c),c}function j5(){const i=document.createElement("canvas");i.width=i.height=64;const t=i.getContext("2d"),e=t.createRadialGradient(32,32,0,32,32,32);for(const[n,s]of[[0,1],[.25,.8],[.6,.36],[1,0]])e.addColorStop(n,"rgba(255,255,255,"+s+")");return t.fillStyle=e,t.fillRect(0,0,64,64),new Lm(i)}function t0(i,t,e,n,s){const o=new Am(new x1({map:t,color:e,opacity:s,blending:Da,depthWrite:!1}));return o.scale.setScalar(n),i.add(o),o}class K5{group=new zo;body=new zo;orbit=new zo;eyes=[];rocks=[];constructor(){const t=j5();this.group.add(this.body,this.orbit);const e=this.body,n=4611177,s=1054496,o=2306881;for(const h of[[.63,.63,.45],[.63,.45,.63],[.45,.63,.63]]){const u=new Ke(zh,[1516076,o,n,s,s,s].map(d=>new zr({color:d})));u.scale.set(...h),e.add(u)}qs(e,8360604,0,.316,-.2,.45,.006,.05),qs(e,6716557,-.21,.316,.01,.056,.006,.37),qs(e,9872301,-.257,.316,-.158,.09,.006,.12),qs(e,3492186,-.316,.166,-.08,.006,.1,.28);for(const h of[-1,1])this.eyes.push(qs(e,16776425,h*.127,.035,.32,.078,.178,.02)),t0(e,t,16642509,.29,.4).position.set(h*.127,.035,.342);this.mouth=qs(e,396308,0,-.134,.321,.15,.055,.019),this.lip=qs(e,12812357,0,-.159,.335,.073,.018,.012);const r=new Map;for(let h=0;h<512;h++){const u=h*Math.PI/256,d=Math.round(14*Math.cos(u)),m=Math.round(14*Math.sin(u));r.set(d+32*m,[d,m])}const a=new pu(zh,new zr,r.size),c=new le,l=new Pt;let f=0;for(const[h,u]of r.values()){const d=f%23===2?.065:.042;c.makeScale(d,d*.82,d).setPosition(h*.039,0,u*.039),a.setMatrixAt(f,c),a.setColorAt(f,l.setHex(f%19<=1?16774859:u<0?13074503:16764033)),f++}this.orbit.add(a);for(let h=0;h<10;h++){const u=[.064,.031,.041,.021][h%4],d=qs(this.orbit,[11503971,16773322,15311949,16764293,4412514][h%5],0,0,0,u,u,u);this.rocks.push(d)}this.flare=t0(this.group,t,16431980,1.55,.28),this.shade=new Ke(new Zo(1.28,1.28),new zr({map:t,transparent:!0,color:1119513,opacity:.72,depthWrite:!1})),this.shade.rotation.x=-Math.PI/2,this.group.add(this.shade)}animate(t,e,n,s,o,r=0,a=0,c=0){const l=.45+.037*Math.sin(e*3.5);this.shade.visible=s<1,this.shade.position.y=.015,this.body.position.y=l,this.orbit.position.y=l-.057,this.flare.position.y=l-.022,this.body.rotation.set(.35-s+.027*t.vz,.29+.095*t.vx+Math.sin(e*1.9)*.08,.09-.044*t.vx+.045*Math.sin(2.6*e));for(const h of this.eyes)h.scale.y=.178*(Math.cos(e*1.86)>.992&&e>.2?.14:1-.72*n);this.mouth.visible=this.lip.visible=a>.035,this.mouth.scale.set(.06+.146*a,.018+.131*a,.02),this.lip.position.y=-.134-this.mouth.scale.y*.42,this.lip.scale.x=this.mouth.scale.x*.55,this.orbit.rotation.set(.45-s+Math.sin(e*1.7)*.073,0,.18+Math.cos(e*2)*.1,"ZXY");for(let h=0;h<this.rocks.length;h++){const u=h*2.4+e*(1.5+h%3*.48),d=.6+.06*Math.sin(h*2+e*3);this.rocks[h].position.set(Math.cos(u)*d,.06*Math.sin(e*4.5+h*6.9),Math.sin(u)*d),this.rocks[h].rotation.set(e,0,e*2+h)}this.orbit.scale.setScalar(1-.12*a+n*.32+o*.72+.14*r);const f=.09*a-.18*n+.075*c;this.body.scale.set(1-f+o*.68,1+f+o*.68,1-f+o*.68),this.flare.material.opacity=.22+n*.49+o*.18+.24*r}}const gn=3.12,Tr=5.4,Z5=.74;function ps(i,t,e){const n=Math.min(1,Math.max(0,(i-t)/(e-t)));return n*n*(3-2*n)}function J5(i,t){const e=Math.min(Tr,Math.max(0,i)),n=ps(i,0,.83)*(1-ps(i,gn+.14,Tr)),s=ps(i,.08,gn-.35)*(1-ps(i,gn,gn+.81)),o=ps(i,gn,gn+.35)*(1-ps(i,gn+.35,Tr)),r=.42*ps(i,0,gn)+.58*ps(i,gn,Tr-.24);return{elapsed:e,diameter:t,hold:s,wave:o,pull:n,bend:r,speed:1-.86*n-.095*s,reveal:ps(i,gn-.16,Tr-.16),airborne:i>=.84}}const{sin:Qn,cos:$s,PI:e0,sqrt:n0}=Math,Ic=ye.smoothstep,i0=[7776182,4817309,13031373,8829626,6259350].map(i=>new Pt(i)),s0=[15113041,16769697,16763511,13336140,15256736].map(i=>new Pt(i)),o0=new Pt;function Q5(i,t,e,n){const{elapsed:s,hold:o,wave:r}=e,a=$s(n),c=Qn(n),l=s-gn,f=Ic(s,0,1)*(1-Ic(l,0,.58));if(f>0){const h=.86*s+.55*o,u=t.r*1.04,d=Qn(t.tilt),m=$s(t.tilt);i.glow=.93+.34*o;for(let g=0;g<270;g++){const x=g%3,p=(g*.4274+h*.76)%1,_=x*2*e0/3+h+p*3.72,v=.31+g%13*.028,b=v*$s(_-p*2.83),y=v*Qn(_-p*2.83),M=n0(1-b*b-y*y),T=t.cx+u*(d*M+m*b),A=t.cy+u*(m*M-d*b),S=u*y,E=Ic(p,0,.93),w=.55+.47*(1-p)+.028*Qn(g*623.3),P=$s(_)*w,U=Qn(_)*w,B=.26*Qn(_+.71),H=(.012+.031*(.5+.5*Qn(g*71.28)))*f*Qn(e0*p)**.58;o0.copy(i0[g%5]).lerp(s0[g%5],Ic(p,.54,.98)),i.cube(T+(P-T)*E,A+(.42+a*U+c*B-A)*E,S+(-c*U+a*B-S)*E,H,H*1.23,H,o0,$s(_),Qn(_))}}if(l>0&&r>0){i.glow=1.82;for(let h=0;h<228;h++){const u=h*2.39996,d=.5+.5*$s(h*673.44),m=1-Math.exp(-1.56*l*(.68+.58*d)),g=h%4===0,x=.54+m*(g?6.3:1.5+4.6*d),p=u+m*.33,_=Qn(u*13)*m*1.7,v=Qn(p)*x*(g?.86:.45+d*.61),b=(g?.045:.018+.019*d)*n0(r)*(1-.68*m);i.cube($s(p)*x,.43+a*v+c*_,-c*v+a*_,b*1.26,b,b,g||h%3?s0[h%5]:i0[h%5],$s(u),Qn(u))}}i.glow=0}const N1=33,Fh=i=>.955-.27*i,O1=i=>Math.max(1,.88/i**.72),B1=6.65,k1=i=>1+i*.072;function t_(i,t,e){const{x:n,z:s,d:o}=i.player,r=i.height(n,s),a=Math.cos(i.yaw),c=Math.sin(i.yaw),l=Math.cos(Fh(i.yaw)),f=Math.sin(Fh(i.yaw)),h=Math.tan(N1*Math.PI/360),u=B1*O1(t)*k1(1)/2,d=e/o+.74;return(m,g,x)=>{const p=(m-n)/o,_=(g-s)/o,v=(x-r)/o-.32,b=p*a+_*c,y=_*a-p*c,M=u-h*(v*f+y*l);return Math.abs(b)>t*M+d*Math.hypot(1,t*h)||Math.abs(v*l-y*f)>M+d*Math.hypot(1,h)}}const Ef=new Map;function Nh(i){return Ef.has(i)||Ef.set(i,new Pt(i)),Ef.get(i)}class e_{constructor(t){const e=new xo;e.setAttribute("pitch",new Fo(new Float32Array(32768),1)),this.mesh=new pu(e,z5(),32768),this.mesh.frustumCulled=!1,this.mesh.castShadow=this.mesh.receiveShadow=!0,this.mesh.setColorAt(0,Nh(16777215)),t.add(this.mesh),this.reset()}reset(){this.n=0,this.frame=null,this.glow=0,this.a=this.mesh.instanceMatrix.setUsage(Zs).array,this.c=this.mesh.instanceColor.setUsage(Zs).array,this.pitches=this.mesh.geometry.attributes.pitch.setUsage(Zs).array}grow(){const t=this.n*2,e=this.mesh;e.dispose(),e.geometry.dispose();const n=new Fo(new Float32Array(t),1).setUsage(Zs);n.array.set(this.pitches),e.geometry.setAttribute("pitch",n),this.pitches=n.array,e.instanceMatrix=new Fo(new Float32Array(t*16),16).setUsage(Zs),e.instanceColor=new Fo(new Float32Array(t*3),3).setUsage(Zs),e.instanceMatrix.array.set(this.a),e.instanceColor.array.set(this.c),this.a=e.instanceMatrix.array,this.c=e.instanceColor.array}cube(t,e,n,s,o,r,a,c=1,l=0,f=0){this.n*16>=this.a.length&&this.grow();const h=this.n*16,u=this.a;u[h]=s*c,u[h+2]=-s*l,u[h+5]=o,u[h+8]=r*l,u[h+10]=r*c,u[h+12]=t,u[h+13]=e,u[h+14]=n,u[h+15]=1;const d=this.frame;if(d)for(let g=0;g<3;g++){const x=d[g],p=d[3+g],_=d[6+g];u[h+g]=s*(x*c-_*l),u[h+4+g]=o*p,u[h+8+g]=r*(x*l+_*c),u[h+12+g]=x*t+p*e+_*n+d[9+g]}else u[h+1]=u[h+4]=u[h+6]=u[h+9]=0;const m=this.n*3;this.c[m]=a.r,this.c[m+1]=a.g,this.c[m+2]=a.b,this.pitches[this.n]=this.glow?-this.glow:f,this.n++}model(t,e,n,s,o,r,a=0){const c=Math.cos(r),l=Math.sin(r),f=(t.pitch||0)*o;let h=0;for(const u of t.parts){const{a:d,b:m,c:g,cs:x,sn:p}=u;if(Math.max(d,m,g)*o<.004)continue;const _=u.rgb??=Nh(u.color),v=x*c-p*l,b=p*c+x*l,y=e+o*(c*u.x+l*u.z),M=n+o*u.y,T=s+o*(c*u.z-l*u.x);if(!a){this.cube(y,M,T,d*o,m*o,g*o,_,v,b,f);continue}const A=Math.imul(++h,2654435769),S=a*((A&127)/127-.5)*2.6,E=1-.33*a,w=a*Math.min(.25,t.extent*o),P=((A>>>9&255)/255-.5)*w,U=((A>>>19&255)/255-.5)*w,B=((A>>>15&255)/255-.3)*w,H=Math.cos(S),L=Math.sin(S);this.cube(y+P,M+B,T+U,d*o*E,m*o*E,g*o*E,_,v*H-b*L,b*H+v*L,f*E)}}flush(){this.mesh.count=this.n;for(const t of[this.mesh.instanceMatrix,this.mesh.instanceColor,this.mesh.geometry.attributes.pitch])t.clearUpdateRanges(),t.addUpdateRange(0,Math.max(1,this.n)*t.itemSize),t.needsUpdate=!0}}function n_(){const i=[],t=[],e=jn(206);for(let r=0;r<1040;r++){i.push(100*e()-50,0,72*e()-36);const a=e()**5*.79+.045;t.push(.7*a,.85*a,a)}const n=new pi,s=new fi(i,3).setUsage(Zs);n.setAttribute("position",s),n.setAttribute("color",new fi(t,3));const o=new _1(n,new an({transparent:!0,depthWrite:!1,vertexColors:!0,uniforms:{power:{value:1}},vertexShader:`
      varying vec3 tint;
      void main() {
        tint=color;
        gl_Position=vec4(position.x/50.,position.z/36.,.99999,1.);
        gl_PointSize=1.2+color.b*1.8;
      }`,fragmentShader:`
      uniform float power;
      varying vec3 tint;
      void main(){
        vec2 p=gl_PointCoord-.5;
        gl_FragColor=vec4(tint,power*(1.-smoothstep(.02,.30,dot(p,p))));
        #include <colorspace_fragment>
      }`}));return o.renderOrder=-1,o.frustumCulled=!1,o.scroll=(r,a)=>{for(let c=0;c<i.length;c+=3){const l=i[c]-r,f=i[c+2]+a;s.array[c]=l-100*Math.round(l/100),s.array[c+2]=f-72*Math.round(f/72)}s.needsUpdate=!0},o}function r0(i){const{x:t,z:e,d:n}=i.player,s=i.height(t,e);if(n>=1||!i.terrain)return s;const o=i.terrain.surfaceAt(t,e,n);return o+(s-o)*ye.smoothstep(n,.28,1)}class i_{scene=new Qc;foreground=new Qc;camera=new Dn(N1,1,.32,60);swallow=[];sparks=[];hits=[];air=new R5;haze=new du(12107706,12,22);blue=new Pt(66311);black=new Pt(0);night=new Pt;hero=new K5;stars=n_();debris=new O5;responseFX=new Y5(this.scene);sun=new Bm(16768427,2.58);constructor(t){this.renderer=new R1({canvas:t,alpha:!0,antialias:!0,powerPreference:"high-performance"});const e=this.renderer;e.autoClear=!1,e.shadowMap.enabled=!0,e.shadowMap.type=K0,this.light=new F5(e);const n=this.sun;n.position.set(-15,16,-7),n.castShadow=!0,n.shadow.mapSize.set(1536,1536),n.shadow.bias=-22e-5,n.shadow.normalBias=.006,this.sky=new Fm(13032186,15319450,1.64),this.scene.add(this.sky,n,this.stars,this.air),this.foreground.add(this.hero.group),this.vox=new e_(this.scene),this.resize(),this.speed=0,this.pop=0,this.clock=0}resize(){const t=innerWidth/innerHeight;this.camera.aspect=t,this.response&&(this.response.aspect=t),this.camera.updateProjectionMatrix(),this.renderer.setPixelRatio(Math.min(2,devicePixelRatio,Math.sqrt(28e5/(innerWidth*innerHeight)))),this.renderer.setSize(innerWidth,innerHeight,!1),this.light.resize(this.renderer);const e=Math.max(8,4.6*t);Object.assign(this.sun.shadow.camera,{left:-e,right:e,top:e,bottom:-e,near:1,far:54}),this.sun.shadow.camera.updateProjectionMatrix()}enter(t,e=!1){this.response=t.response,this.response&&(this.response.aspect=this.camera.aspect),e||(this.swallow.length=this.sparks.length=this.hits.length=0,this.pop=this.speed=this.recoil=this.inhale=0,this.starX=this.starZ=0),this.debris.reset(),t.onDig=this.debris.burst.bind(this.debris),this.hero.group.position.set(0,0,0),this.ground=r0(t)}eat(t,e,n){I5(this,t,e,n)}render(t,e,n=0){const s=t.player,o=s.d,r=r0(t)-this.ground;this.ground+=r*(Math.abs(r)>o?1:1-Math.exp(-e*9));const a=Math.cos(t.yaw),c=Math.sin(t.yaw);this.speed+=(Math.hypot(s.vx,s.vz)/3.8-this.speed)*(1-Math.exp(-5*e)),this.clock+=e;const l=ye.smoothstep(n,.61,.96),f=ye.smoothstep(o,86e4,22e5),h=ye.smoothstep(o,134e3,59e4),u=this.motion&&t.escape,d=u?.hold||0,m=u?.wave||0,g=Fh(t.yaw)-.385*h+.52*f-.235*d+.078*m,x=this.camera;let p=B1-1.2*f;if(this.motion){p*=k1(this.speed)*(1-.237*d+.42*m);const T=this.swallow.find(A=>A.earth||A.sun);T&&(p*=1-.255*Math.sin(Math.PI*Math.min(1,T.age/T.duration))**2)}p*=O1(x.aspect),l&&(p*=1-.18*l);const _=p/(2*Math.tan(x.fov*Math.PI/360));x.position.set(0,_*Math.sin(g)+.32,_*Math.cos(g));const v=this.motion&&!t.finished?(t.response?.shake||0)*.044+this.pop*.022:0;x.lookAt(v*Math.sin(this.clock*42),.32+v*Math.cos(this.clock*51),0),x.updateMatrixWorld();const b=t.next&&t.blend||0;if(t.globe||t.earth||t.next?.globe){const T=this.motion&&!t.finished?(t.earth?.dead?.48:1.35)*e:0;this.starX+=s.vx*T,this.starZ+=s.vz*T,this.stars.scroll(this.starX,this.starZ)}if(t.region===1&&b>0){const T=ye.smoothstep(b,0,.09);T<1&&this.layer(t,e,-1,p,g,_,l),this.layer(t,T<1?0:e,T,p,g,_,l,t.next)}else this.layer(t,e,1,p,g,_,l);const y=this.motion&&!t.finished&&t.response?.pulse||0;this.hero.animate({vx:s.vx*a+s.vz*c,vz:s.vz*a-s.vx*c},this.clock,this.pop,g,l,y,this.inhale,this.recoil),u&&(this.hero.orbit.scale.multiplyScalar(1-.16*d+.61*m),this.hero.flare.material.opacity+=.25*d+.54*m,this.hero.body.rotation.z+=.18*d-.23*m,this.hero.shade.visible=!1);const M=.139*p*l;this.hero.group.position.set(0,M*Math.cos(g),-M*Math.sin(g)),this.renderer.clearDepth(),this.renderer.render(this.foreground,x)}layer(t,e,n,s,o,r,a,c=null){const l=t.player,f=l.d,h=this.camera,u=Math.cos(t.yaw),d=Math.sin(t.yaw),m=this.ground,g=c?nl(c):t.globe?nl(t):null,x=this.motion&&t.escape,p=x?.hold||0,_=x?.wave||0,v=t.escape&&t.blend>0?t.next:null;_&&(g.cx-=1.27*_,g.cy-=.33*_);const b=t.ground===null,y=this.renderer,M=ye.smoothstep(Math.log(f),1.4,5.2);this.sun.intensity=c?2.21+.82*t.blend:b||g?3.03-1.87*p+1.34*_:2.84-.63*M,this.sky.intensity=b?1.25:1.6-.12*M-.91*p-(v?.23*t.blend:0),this.scene.fog=t.heading&&!c?this.haze:null,this.haze.near=r+s*(1.1-1.65*t.yaw),this.haze.far=r+s*1.59;const T=t.earth?.dead?ye.smoothstep(t.t-t.eclipse,.78,4.1):0;this.stars.visible=b||!!g,this.stars.material.uniforms.power.value=.85-T*.58-.45*p+.65*_,y.setClearColor(this.stars.visible?T?this.night.copy(this.blue).lerp(this.black,T):this.blue:Nh(t.ground),1),this.air.visible=!1;const A=this.vox;if(A.reset(),A.mesh.rotation.y=t.yaw,g||t.earth&&!t.earth.dead){const P=g||P1(t);Math.abs(P.cx)<P.r+11&&Math.abs(P.cz)<P.r+11&&(L1(A,c||t,P,h,this.clock,c?t:null),this.air.show(P.cx,P.cy,P.cz,P.r,!1,1+.8*p+1.3*_))}else t.terrain&&t.terrain.draw(A,t,m,s,h.aspect,o,r);const S=Math.cos(o),E=Math.sin(o),w=s*.5/r;for(const P of c||v?[t,c||v]:[t])for(const U of P.entities){if(a===1)break;if(U.terrain||U.dead||U.earth||U.hidden||f<U.min||f>U.max)continue;let B=U.m;for(;B.far&&f>=B.farAt;)B=B.far;const H=U.scale/f;let L=(U.x-P.player.x)/f,N=(U.z-P.player.z)/f,I=(U.y-m)/f,O=H*(1-a);const W=B.extent*H;let Y;if(c&&P===t){if(U.destination)continue;L*=t.mx,N*=t.mz,I-=(L*L+N*N)/(2*g.r),O*=1-ye.smoothstep(t.blend,.36,1)}else if(g&&P!==v){if(Y=I1(g,U.x,U.z),Y[3]*(h.position.x-g.cx)+Y[4]*(h.position.y-g.cy)+Y[5]*(h.position.z-g.cz)<g.r-.45)continue;c&&U.coast&&(Y[9]=ye.lerp((U.coast.x-l.x)/f,Y[9],t.blend),Y[10]*=t.blend,Y[11]=ye.lerp((U.coast.z-l.z)/f,Y[11],t.blend)),L=Y[9],N=Y[11],I+=Y[10],O*=1-ye.smoothstep(g.flight,.78,1),c&&!U.coast&&(O*=ye.smoothstep(t.blend,.17,.94))}else if((b||P===v)&&!U.goal){if(P===v&&(O*=t.blend),!U.outer){const _t=P.earth.dead?ye.smoothstep(P.t-P.eclipse,0,1.65):0;O*=(1-_t)*(.16+.84*ye.smoothstep(U.size/f,.025,.15))}U.outer&&(O*=ye.smoothstep(U.age,0,.52))}const et=I+B.top*H,z=L*u+N*d,q=N*u-L*d;if(Math.max(B.extent,B.top-B.bottom)*O<.004)continue;const rt=Math.min(0,I+B.bottom*H),j=Math.max(0,et),J=s*.5+w*((.32-rt)*E+(W-q)*S)+.1;if(et<-12||Math.abs(z)>J*h.aspect+W+(z<0?j:0)||(et-.32)*S-(q-W)*E<-J||(rt-.32)*S-(q+W+.5*j)*E>J)continue;const ft=Math.max(2*B.extent,B.top-B.bottom)*H*innerHeight/s,gt=P.terrain&&(U.onGround||!U.update&&!U.kit)&&U.size<f*1.8?P.terrain.depth(U.x,U.z)/f:0;U.goal&&(F1(A,this.air,L,I,N,O*.5,this.clock),A.glow=1.84+.13*Math.sin(this.clock*2.1)),Y?(A.frame=Y,A.model(Ih(B,ft),0,(U.y-m)/f-gt,0,O,U.ry),A.frame=null):A.model(Ih(B,ft),L,I-gt,N,O,U.ry),A.glow=0,U.kit&&!t.finished&&!t.escape?.airborne&&this.responseFX.equipment(A,t,U,L,I-gt,N,O,this.motion)}U5(this,t,e),this.debris.draw(A,t,m,e),this.responseFX.draw(A,t,m,this.renderer.domElement.height,this.motion),x&&Q5(A,g,x,o),A.flush(),this.light.render(y,this.scene,h,b||!!g,n)}}const{min:va,max:Oh,pow:s_,round:Tf,sin:br,cos:o_,exp:r_,PI:Af}=Math,Lc=i=>440*2**((i-69)/12),Uc=i=>Oh(0,va(1,i)),a_={brass:[[238,130,.56],[560,210,1],[990,380,.47],[1770,560,.28]],cello:[[273,108,.55],[560,145,.74],[1210,350,.51],[2290,625,.53]],alto:[[707,130,1.1],[1150,175,.82],[2670,300,.28]],bass:[[396,95,.95],[805,152,.52],[2320,260,.16]],pipe:[[210,150,.53],[710,230,.22],[1470,375,.14]]};class c_{tables=new Map;serial=0;constructor(t){this.s=t}table(t,e){const n=this.s.a;if(!n.createPeriodicWave)return;const s=t+Tf(e/3);if(this.tables.has(s))return this.tables.get(s);const o=Lc(Tf(e/3)*3),r=new Float32Array(65),a=new Float32Array(65);for(let l=1;l<r.length;l++){const f=l*o;let h=l===1?1:.1;for(const[m,g,x]of a_[t])h+=x*r_(-.5*((f-m)/g)**2);t==="pipe"&&l%2===0&&(h*=.41),(t==="bass"||t==="alto")&&l>1&&(h*=1.57);const u=h/s_(l,t==="brass"?.54:t==="pipe"?1.07:.79),d=l*l*.64+l*.27;r[l]=u*o_(d),a[l]=u*br(d)}const c=n.createPeriodicWave(r,a);return this.tables.set(s,c),c}voice(t,e,n,s,o,r=.18,a=!0,c=0){const l=this.s,f=l.a,h=this.table(o,e),u=++this.serial;for(let d=0;d<(a?2:1);d++){const m=a?d:u%2,g=f.createOscillator(),x=f.createGain(),p=f.createBiquadFilter(),_=d*va(.022,.067*n),v=t+_,b=n-_,y=m?1:-1,M=Lc(e+y*(.026+.018*br(u*2.4)));h?g.setPeriodicWave(h):g.type="triangle";const T=o==="brass"?.985:o==="pipe"?1:.995;if(g.frequency.setValueAtTime(M*T,v),g.frequency.exponentialRampToValueAtTime(M,v+va(.112,r*b)),b>.58&&(o==="alto"||o==="bass"||o==="cello")){const w=o==="alto"?.0052:.0031;for(let P=.15;P<b;P+=.045){const B=br(2*Af*(4.72+.38*br(u)+.4*d)*P+u)*w*br(Af*P/b)+y*.0012;g.frequency.linearRampToValueAtTime(M*(1+B),v+P)}}g.frequency.exponentialRampToValueAtTime(M*(1+.0016*y),t+n);const A=o==="brass"?2450:o==="cello"?3180:2100;p.type="lowpass",p.Q.value=.64,p.frequency.setValueAtTime(Oh(M*1.28,A*.21),v),p.frequency.exponentialRampToValueAtTime(A,v+b*r),p.frequency.exponentialRampToValueAtTime(Oh(M*1.2,.3*A),t+n);const S=s*(a?.72:1);x.gain.setValueAtTime(0,v);const E=c?Math.ceil(b*c*3.5):8;for(let w=1;w<=E;w++){const P=w/E,U=va(1,P/r)*va(1,(1-P)/.32),B=c?.77+.23*br(u+d+P*b*2*Af*(c+.27*d)):1;x.gain.linearRampToValueAtTime(S*U*B*(1-.16*P),v+b*P)}g.connect(p).connect(x).connect((l.hall||l.sides)[m]),g.start(v),l.track(g,t+n+.006,l.score)}}wind(t,e,n,s,o,r=.67,a){const c=this.s,l=c.a,f=l.createBufferSource(),h=l.createBiquadFilter(),u=l.createGain();f.buffer=c.noise,f.loop=!0,h.type="bandpass",h.Q.value=.84,h.frequency.setValueAtTime(n,t),h.frequency.exponentialRampToValueAtTime(s,t+e),u.gain.setValueAtTime(0,t),u.gain.linearRampToValueAtTime(o,t+e*r),u.gain.linearRampToValueAtTime(0,t+e);const d=a||(c.hall||c.sides)[this.serial%2];f.connect(h).connect(u).connect(d),f.start(t,Math.random()*.5),c.track(f,t+e+.004,d)}drum(t,e,n=1,s=this.s.score){const o=this.s;o.note(t,114,.26*n,.29*e,"sine",s,47,.006),o.note(t+.017,61,1.13*n,.27*e,"sine",s,34,.026),o.note(t+.01,187,.46*n,.087*e,"triangle",s,93,.004),this.wind(t,.36*n,563,97,.153*e,.03,s)}bell(t,e,n){const s=this.s;for(const[o,r,a]of[[0,1,2.7],[12,.63,1.86],[19,.27,.87],[24,.18,.53]])s.note(t,Lc(e+o),a,r*n,"sine",s.echo,Lc(e+o),.014)}storm(t,e,n,s,o){const r=this.s,a=r.phrase,c=16*e,l=Uc((o-7)/4.8),f=Uc((o-9)/2.45),h=Math.floor(r.beat/128)%3,u=s===0||s===4,d=s===3||s===7;if(n===0){if(r.swell(t,a[0]-12,c*(d?.64:1),.121,"sine",r.score,a[0]-12,.08),this.voice(t,a[0],c*(d?.64:.99),.143,"cello",.14,!0,l>.43?6:0),u||f>.26&&s%2===0){const g=c*(u?1.38:.91);this.voice(t,a[0],g,.181,"brass",.16),this.voice(t+.042,a[1],g*.87,.106,"brass",.23),this.wind(t,g,126,440,.122,.37)}if(!d&&l>.11&&(this.voice(t,a[3],c,.084*l,"bass",.41),this.voice(t,a[4]+12,c,.071*l,"cello",.52,!0,8.2)),s===1||f>.4&&s===5){const g=a[4]+12;this.bell(t+.02,g,.094),this.bell(t+e*3.1,g-12,.069)}if(d&&(this.wind(t+.17*c,.76*c,115,1450,.132+.045*f,.87),this.voice(t+e,a[3]+12,c*.78,.097,"cello",.59,!0,10)),l>.16&&(s%4===1||d||f>.54&&s%4===2)){const g=Uc((l-.1)*1.4);this.voice(t,a[2]+12,e*9,.097*g,"alto",.32),this.voice(t+e*3,a[3]+12,e*8,.081*g,"alto",.41),this.voice(t+e*6,a[4]+12,e*8,.087*g,"cello",.43,!0,10.7),f>.12&&(this.voice(t+e*7,a[2]+24,e*7,.068*f,"alto",.51),this.voice(t+e*9,a[4]+24,e*5,.042*f,"cello",.47,!0,11.6))}}if(d&&n>=11+Tf(3*f))return;if(n===0||n===8&&(!d||h===1)){const g=n===0?u?1.16:.87:.69;this.drum(t,g,u&&n===0?1.46:.89),this.drum(t+e*(1.22-.25*l),g*.49,.64)}if((h===1?[0,2,5,8,11,13,14]:s%2?[0,3,5,8,10,13]:[0,3,6,8,11,14]).includes(n)||f>.6&&n%2===0){const g=a[n===5||n===6||n===10||n===14?1:0],x=n%8===0?1:.71;this.voice(t,g+12,e*1.84,x*(.095+.061*l),"cello",.075,!1),(n%8===0||f>.34)&&this.voice(t+.008,g,e*2.6,.095*x,"brass",.055,!1)}if(l>.23&&(n===6||n===11&&!d)&&(this.drum(t,.48*l,.85),this.wind(t,e*2.73,1250,170,.09*l,.096)),s%4===2&&(n===0||n===6||n===10)){const g=a[n===0?4:n===6?2:3];this.voice(t,g,e*(n===6?4.4:6.2),.116,"brass",.16),f>0&&this.voice(t,g+12,e*6,.073*f,"alto",.37)}f>.07&&n===4&&!d&&(this.voice(t,a[2]+12,e*11,.085*f,"alto",.44),this.voice(t,a[3]+12,e*11,.076*f,"cello",.49,!0,9.4))}fall(t,e){const n=this.s,o=gn-.51-e;if(!(o<=.12)){if(n.settings.music){for(const[r,a,c]of[[.09,.88,.71],[.49,.74,1.04],[1.19,.61,1.38],[2.17,.37,.73]])r>=e&&this.drum(t+r-e,a,c);this.voice(t+.07,38,o,.14,"brass",.54),this.voice(t+.09,57,o,.111,"alto",.57),this.voice(t+.11,69,o,.1,"cello",.64,!0,6.1),this.voice(t+.09,81,o,.046,"alto",.54),n.swell(t+.07,38,o,.12,"sine",n.score,26,.4),this.wind(t,o,120,2130,.126,.84)}n.settings.effects&&(this.wind(t,o,770,64,.23,.42,n.air),this.wind(t,o,107,1570,.139,.91,n.air))}}orbit(t,e,n,s,o){const r=this.s,a=r.phrase,c=16*e,l=Uc((o-12.07)/.91);if(n===0&&(s===0&&(r.note(t,84,2.22,.34,"sine",r.score,29,.024),this.wind(t,1.82,1390,103,.188,.057)),r.swell(t,a[0]-12,c,.13,"sine",r.score,a[0]-12,.129),this.voice(t,a[0],c,.157,"pipe",.17),this.voice(t,a[1],c,.096,"bass",.34),this.voice(t,a[2],c,.118,"bass",.24),this.voice(t+.034,a[3]+12,c*.97,.109,"alto",.34),this.voice(t+.066,a[4]+12,c*.96,.105,"alto",.43),s%2===0&&this.bell(t+e*.64,a[2]+12,.073),l>.22&&this.voice(t,a[0],c,.17*l,"brass",.28)),n===0||n===8){const f=a[s%2===0==(n===0)?4:3];this.voice(t,f,c*.56,.11,"alto",.32),l>.1&&(this.drum(t,.95*l,1.7),this.drum(t+e*1.13,.5*l,.85),this.voice(t,f+12,c*.55,.072*l,"cello",.29,!0,7.3))}l>.42&&n%4===2&&this.voice(t,a[n===6?1:0]+12,e*3,.108*l,"cello",.08,!1)}}const qe=i=>440*2**((i-69)/12),ms=i=>Math.min(1,Math.max(0,i||0)),da=[.04,.58,2.4,3.6,7,13,19,52,170,1210,2500,175e3,22e5,12742e3],pa=[101,103,104,105,107,109,112,82,87,94,99,111,122,122],a0={panic:.75,skid:.47,dispatch:2.2,guard:2.7,air:2.25,light:.13,heavy:.32,absorb:.12},l_={bow:[0,1,.38,.257,.154,.093,.078,.041,.032,.024,.014,.008],horn:[0,1,.64,.41,.236,.164,.083,.057,.033,.019],choir:[0,1,.08,.264,.09,.113,.084,.048,.019,.024,.011,.007]},c0={cloth:[1100,.19,.113,0],grass:[2750,.13,.099,0],soil:[570,.14,.201,151],sand:[3980,.17,.071,0],stone:[1320,.09,.153,388],paint:[2340,.08,.112,530],asphalt:[780,.12,.177,223],water:[960,.24,.137,318]};function Fs(i,t=3){return[i,i+7,i+12,i+12+t,i+19]}const Fr=Fs(38,4),lo=Fs(33,4),il=Fs(31,4),Nr=Fs(35),Rs=Fs(38),Oa=Fs(34,4),f_=Fs(39,4),sl=Fs(31),H1=Fs(33),h_=[Fr,lo,Nr,il,Fr,Nr,il,lo],u_=[Nr,il,Fr,lo,Nr,il,lo,Nr],d_=[Rs,Rs,Oa,H1,sl,Rs,Oa,lo],p_=[Rs,Rs,sl,lo,Rs,Oa,f_,lo],m_=[Rs,Oa,sl,H1,Rs,sl,Oa,lo],x_=[[[0,4],[3,2],[6,3],[8,4],[12,3]],[[2,3],[5,2],[9,1],[13,2]],[[0,2],[4,3],[6,4],[10,3],[12,2]],[[3,1],[6,2],[8,3],[12,2]]],l0=[[38,57,81,7.6],[33,52,null,6.3],[41,60,72,8.5],[38,57,null,6.8],[34,53,77,9.1],[41,60,null,7.1],[33,52,76,8.3],[38,57,74,9.7]];class g_{phase=0;running=!1;next=0;beat=0;previous=-1;nextErode=0;streak=0;tension=0;cooldown={};tails=new Map;restUntil=0;previousWeight=0;afterEarth=!1;fallen=!1;driftIndex=0;nearby=[0,0,0];ambience=[0,0,0];lastReact=-1;nextRotor=0;nextEngine=0;nextSiren=0;constructor(t){this.settings=t,this.ensemble=new c_(this)}unlock(){if(window.AudioContext||window.webkitAudioContext){if(!this.a){const t=this.a=new(window.AudioContext||window.webkitAudioContext),e=t.createDynamicsCompressor();e.threshold.value=-12,e.ratio.value=5,e.connect(t.destination),this.music=t.createGain(),this.sfx=t.createGain(),this.music.gain.value=this.sfx.gain.value=0,this.score=t.createGain(),this.score.connect(this.music),this.coda=t.createGain(),this.coda.gain.value=0,this.coda.connect(e),this.terrain=t.createGain(),this.terrain.connect(this.sfx),this.air=t.createGain(),this.air.connect(this.sfx),this.music.connect(e),this.sfx.connect(e),this.echo=t.createDelay(),this.echo.delayTime.value=.21;const n=t.createGain();n.gain.value=.22,this.echo.connect(n),n.connect(this.echo),n.connect(this.score),this.waves={};for(const[l,f]of Object.entries(l_))this.waves[l]=t.createPeriodicWave(new Float32Array(f.length),Float32Array.from(f));const s=t.createConvolver(),o=t.createGain(),r=t.createBuffer(2,Math.floor(2.55*t.sampleRate),t.sampleRate);for(let l=0;l<2;l++){const f=r.getChannelData(l);for(let h=0;h<f.length;h++)f[h]=(Math.random()*2-1)*(1-h/f.length)**3}s.buffer=r,o.gain.value=.36,s.connect(o).connect(this.score),this.sides=[-.56,.56].map(l=>{const f=t.createStereoPanner();return f.pan.value=l,f.connect(this.score),f.connect(s),f});const a=t.createGain();a.gain.value=1.86,a.connect(s),this.hall=[-.73,.73].map(l=>{const f=t.createStereoPanner();return f.pan.value=l,f.connect(this.score),f.connect(a),f}),this.noise=t.createBuffer(1,t.sampleRate,t.sampleRate);const c=this.noise.getChannelData(0);for(let l=0;l<c.length;l++)c[l]=2*Math.random()-1;this.levels(),setInterval(()=>this.schedule(),42)}this.a.state==="suspended"&&this.a.resume()}}levels(){if(!this.a)return;const t=this.settings.muted?0:.58,e=this.a.currentTime;this.music.gain.setTargetAtTime(t*this.settings.music/100*(this.running?1:.14),e,.04),this.score.gain.cancelScheduledValues(e),this.score.gain.setTargetAtTime(this.running?1:0,e,.02),this.coda.gain.setTargetAtTime(this.won?t*this.settings.music/100:0,e,.025),this.sfx.gain.setTargetAtTime(t*this.settings.effects/100,e,.02),this.terrain.gain.setTargetAtTime(this.running&&!this.afterEarth&&this.lifting==null&&!this.inOrbit?1:0,e,.008),this.air.gain.setTargetAtTime(this.running?1:0,e,.013)}play(t,e=!1){this.running=t,(!t||e)&&(this.nextErode=this.next=this.nextRotor=this.nextEngine=this.nextSiren=0,this.nearby.fill(0),this.ambience.fill(0),this.cooldown={},this.a&&this.release(this.a.currentTime+.09)),e&&(this.beat=this.phase=this.streak=this.tension=0,this.previous=this.lastReact=-1,this.won=this.afterEarth=this.fallen=!1,this.lifting=null,this.inOrbit=!1,this.ensemble.serial=0,this.restUntil=this.driftIndex=this.previousWeight=0,this.phrase=this.lastChord=null,this.bpm=pa[0]),this.levels(),t&&this.lifting!=null&&this.pressure()}track(t,e,n){t.stop(e),n!==this.sfx&&(this.tails.set(t,e),t.onended=()=>this.tails.delete(t))}release(t){for(const[e,n]of this.tails)n>t&&e.stop(t);this.tails.clear()}cut(t){this.score.gain.cancelScheduledValues(t),this.score.gain.setTargetAtTime(0,t,.009),this.release(t+.069),this.score.gain.setTargetAtTime(1,t+.072,.016)}note(t,e,n,s,o="sine",r=this.sfx,a=e,c=.006){const l=this.a,f=l.createOscillator(),h=l.createGain();f.type=o,f.frequency.setValueAtTime(e,t),a!==e&&f.frequency.exponentialRampToValueAtTime(a,t+n*.8),h.gain.setValueAtTime(0,t),h.gain.linearRampToValueAtTime(s,t+c),h.gain.exponentialRampToValueAtTime(1e-4,t+n),f.connect(h),h.connect(r),r===this.echo&&h.connect(this.score),f.start(t),this.track(f,t+n+.01,r)}hiss(t,e,n,s,o=this.music){const r=this.a,a=r.createBufferSource(),c=r.createBiquadFilter(),l=r.createGain();a.buffer=this.noise,c.type="bandpass",c.frequency.value=n,l.gain.setValueAtTime(s,t),l.gain.exponentialRampToValueAtTime(1e-4,t+e),a.connect(c).connect(l).connect(o),a.start(t,Math.random()*.2),this.track(a,t+e,o)}swell(t,e,n,s,o,r,a=e,c=.19){const l=this.a,f=l.createOscillator(),h=l.createGain();this.waves[o]?f.setPeriodicWave(this.waves[o]):f.type=o,f.frequency.setValueAtTime(qe(e),t),f.frequency.exponentialRampToValueAtTime(qe(a),t+n),h.gain.setValueAtTime(0,t),h.gain.linearRampToValueAtTime(s,t+c*n),h.gain.linearRampToValueAtTime(s*.74,t+.72*n),h.gain.linearRampToValueAtTime(0,t+n),f.connect(h).connect(r),f.start(t),this.track(f,t+n+.01,r)}react(t,{sirens:e,rotors:n,engines:s}={}){const o=Math.max(.04,t||.04);let r=0;for(;r<da.length-2&&o>=da[r+1];)r++;this.tension=r+ms(Math.log(o/da[r])/Math.log(da[r+1]/da[r])),!this.afterEarth&&(this.nearby[0]=ms(e),this.nearby[1]=ms(n),this.nearby[2]=ms(s),this.lastReact=this.a?.currentTime??-1)}traffic(t){const e=Math.min(.24,t-(this.lastTraffic??t-.04));this.lastTraffic=t;for(let a=0;a<3;a++){const c=t-this.lastReact<.4?this.nearby[a]:0;this.ambience[a]+=(c-this.ambience[a])*(1-Math.exp(-e*(c>.1?9:4)))}const[n,s,o]=this.ambience,r=this.terrain;if(n>.05&&t>=this.nextSiren){this.nextSiren=t+2.1+Math.random()*1.8;const a=71+Math.random()*2,c=.26+Math.random()*.2;this.swell(t,a,c,.027*n,"sine",r,a+6,.26),this.swell(t+c*.91,a+6,c*1.43,.02*n,"sine",r,a-1,.12)}if(s>.05&&this.nextRotor<t+.08){const a=Math.max(t,this.nextRotor);this.nextRotor=a+.115-.029*s+.006*Math.sin(a*4),this.note(a,115+s*25,.17,.091*s,"triangle",r,64),this.hiss(a,.116,370,.15*s,r)}if(o>.05&&t>=this.nextEngine){this.nextEngine=t+.43;const a=32+o*8+Math.sin(t*1.7)*2;this.swell(t,a,.71,.062*o,"horn",r,a-2.5,.3),this.hiss(t,.79,680,.108*o,r)}}event(t,e=1){const n=this.a;if(!n||this.lifting!=null||this.inOrbit||this.afterEarth||!this.running||n.state!=="running"||this.settings.muted||!this.settings.effects)return;const s=n.currentTime,o=this.terrain;if(!a0[t]||e<.025||s<this.cooldown[t])return;const r=t==="light"||t==="heavy"||t==="absorb";if(r&&s<this.cooldown.impulse)return;r&&(this.cooldown.impulse=s+.056),this.cooldown[t]=s+a0[t];const a=ms(e)**.75,c=Math.random()*3-1.5;if(t==="panic")this.swell(s,72+c,.16,.051*a,"choir",o,81+c),this.swell(s+.1,79+c,.28,.046*a,"choir",o,70+c);else if(t==="skid")this.hiss(s,.42,2540,.18*a,o),this.swell(s,80+c,.32,.032*a,"bow",o,67+c,.11);else if(t==="dispatch")this.hiss(s,.22,1900,.12*a,o),this.note(s+.02,983,.16,.093*a,"sine",o),this.note(s+.12,725,.23,.094*a,"sine",o);else if(t==="guard"){for(const l of(this.phrase||Nr).slice(0,3))this.swell(s,l,.69,.061*a,"horn",o,l,.09);this.note(s,158,.75,.25*a,"sine",o,38)}else t==="air"?(this.swell(s,58+c,1.17,.071*a,"bow",o,38+c,.41),this.swell(s+.03,70+c,1.07,.038*a,"sine",o,51+c,.4),this.hiss(s+.34,1.03,735,.23*a,o)):t==="light"?(this.note(s,qe(82+c),.107,.089*a,"triangle",o,235,.002),this.hiss(s,.056,3010,.068*a,o)):t==="heavy"?(this.note(s,qe(61+c),.36,.16*a,"triangle",o,42,.002),this.hiss(s,.25,810,.19*a,o)):t==="absorb"&&(this.note(s,142,.186,.13*a,"sine",o,qe(77+c)),this.note(s+.035,qe(84+c),.132,.062*a,"sine",o,499))}pressure(){if(!this.a||!this.running||this.settings.muted)return;const t=this.a.currentTime;this.terrain.gain.setTargetAtTime(0,t,.085),this.ensemble.fall(t,this.lifting);const e=t+Math.max(0,gn-.56-this.lifting);this.score.gain.cancelScheduledValues(e),this.score.gain.setTargetAtTime(0,e,.036)}lift(t){if(this.inOrbit||this.afterEarth||this.won)return;const e=this.lifting==null;if(this.lifting=t,e&&(this.ambience.fill(0),this.nearby.fill(0),this.a&&this.cut(this.a.currentTime),this.pressure()),t<gn||(this.lifting=null,this.inOrbit=this.fallen=!0,this.bpm=57,this.beat=this.next=0,this.phrase=this.lastChord=Rs,!this.a))return;const n=this.a.currentTime;this.release(n+.004),this.levels(),this.running&&this.settings.effects&&!this.settings.muted&&(this.ensemble.wind(n,1.38,1860,68,.18,.045,this.air),this.note(n,116,1.89,.32,"sine",this.air,25,.014)),this.schedule()}schedule(){const t=this.a;if(!t||!this.running||this.won||this.settings.muted||t.state!=="running")return;const e=t.currentTime;if(this.lifting!=null||(!this.afterEarth&&!this.inOrbit&&this.settings.effects&&this.traffic(e),!this.settings.music))return;if(this.afterEarth){this.next<e+.265&&this.drift(Math.max(e+.01,this.next));return}const n=this.tension,s=Math.min(pa.length-2,Math.floor(n)),o=this.inOrbit?57+23*ms(n-12):pa[s]+(pa[s+1]-pa[s])*(n-s);if(this.bpm??=o,this.next||(this.next=e+.023),!this.fallen&&n>=7&&(this.fallen=!0,this.cut(e),this.next=e+.34,this.bpm=o,this.beat=0),this.next<e){const r=Math.ceil((e-this.next)*this.bpm/15);this.next+=r*15/this.bpm,this.beat+=r}for(;this.next<e+.265;){this.bpm+=(o-this.bpm)*.16;const r=15/this.bpm,a=this.beat%16,c=Math.floor(this.beat/16)%8,l=this.next;if(a===0||!this.phrase){const f=this.inOrbit?m_:this.fallen?n>=11?p_:d_:n>=1?u_:h_;this.lastChord=this.phrase||Fr,this.phrase=f[c],this.changeAt=l}this.fallen?this.inOrbit?this.ensemble.orbit(l,r,a,c,n):this.ensemble.storm(l,r,a,c,n):this.street(l+(a%2?.11*r:0),r,a,c,n),this.next+=r,this.beat++}}theme(t,e,n,s,o,r){for(const[a,c]of x_[n%4])if(e===a){const l=this.phrase[c]+o*12;r==="keys"?(this.note(t,qe(l),.52,s,"triangle",this.echo),this.note(t+.006,qe(l+12),.184,s*.31,"sine",this.sides[n%2])):this.swell(t,l,.338,s,r,this.sides[n%2],l,.12)}}street(t,e,n,s,o){const r=this.phrase,a=this.score,c=ms((o-.6)/5.7),l=16*e;if([0,6,11].includes(n)){const f=qe(r[n===11?1:0]);this.note(t,f,e*(n?4:6),.27,"triangle",a),this.note(t,f,e*5,.13,"sine",a)}if([0,6,12].includes(n))for(let f=2;f<=4;f++)this.note(t+(f-2)*.017,qe(r[f]),.9,(n?.046:.067)*(1-.52*c),"triangle",a);if(Math.floor(this.beat/128)%2===0||c>.38)this.theme(t,n,s,.116-.031*c,c>.47?0:1,c>.72?"choir":"keys");else if(n%2===0){const f=r[[2,3,4,3,2,4,3,1][n/2]]+12;this.note(t,qe(f),.76,.087,"sine",this.echo)}if(n===0&&c>0)for(const f of[1,2,3])this.swell(t,r[f],l,.057*c,"choir",this.sides[f%2],r[f],.28);if(o>=2.4&&[0,3,6,8,11,14].includes(n)){const f=r[n===11||n===14?1:0]+12;this.swell(t,f,e*1.82,.085*c,"bow",this.sides[0],f,.062)}if(o>=4&&n===0&&this.swell(t,r[0],l*.94,.096*c,"horn",this.sides[1]),(n===0||n===8||n===6||n===14)&&this.note(t,138,.28,.31,"sine",a,42),(n===4||n===12)&&(this.hiss(t,.17,2450,.123-.046*c,a),this.note(t,198,.105,.09,"triangle",a,128)),(n%2===0||n===15&&s%2)&&this.hiss(t,n===14?.14:.068,7100,n%4?.046:.024,a),o>1.4&&this.beat%64===32)for(const f of[0,.25])this.note(t+f,qe(r[4]+24),.94,.042,"sine",this.echo)}drift(t){const[e,n,s,o]=l0[this.driftIndex++%l0.length],r=this.sides[this.driftIndex%2],a=this.sides[1-this.driftIndex%2];this.swell(t,e,o*.93,.061,"sine",this.score,e,.35),this.swell(t+.28,n,o*.74,.036,"choir",r,n,.45),s&&(this.swell(t+o*.37,s,o*.34,.024,"sine",a,s,.27),this.note(t+o*.51,qe(s-12),1.91,.032,"sine",this.echo)),this.next=t+o}click(){if(!this.a||this.settings.muted||!this.settings.effects)return;const t=this.a.currentTime;this.note(t,587,.1,.15,"triangle",this.sfx,880),this.note(t+.045,1174,.075,.075)}bite(t){const e=this.a;if(!e||this.settings.muted||!this.settings.effects||!(t>0))return;const n=e.currentTime,s=ms(t),o=n-this.previous;if(n<this.restUntil||this.lifting!=null)return;const r=s>.73&&this.previousWeight<.38;if(o<(this.afterEarth?.224:.092)&&!r)return;this.streak=o<.36?this.streak+1:0,this.previous=n,this.previousWeight=s;const a=(.34+.66*Math.sqrt(s))/(1+Math.min(this.streak,6)*.12),c=(n<this.changeAt?this.lastChord:this.phrase)||Fr;if((this.tension>=7||this.inOrbit)&&!this.afterEarth){const g=ms((this.tension-7)/5),x=.72+.42*s+.29*g,p=a*(this.inOrbit?.56:.87);this.ensemble.drum(n,p,x,this.sfx),this.note(n+.022,qe(c[0]+12),.52*x,.107*p,"triangle",this.sfx),s>.46&&this.ensemble.wind(n,.47*x,1340,162,.147*p,.065,this.sfx);return}const l=[2,3,4,3,2,4][this.streak%6],f=this.afterEarth?[50,57,62,57][this.streak%4]:c[l]+(this.tension<1?12:0),h=qe(f),u=a*(this.afterEarth?.58:1);this.note(n,158-31*s,.139+.103*s,.27*u,"sine",this.sfx,66-24*s,.003);const d=e.createOscillator(),m=e.createGain();d.frequency.setValueAtTime(h*1.43,n),d.frequency.exponentialRampToValueAtTime(h*.67,n+.016),d.frequency.exponentialRampToValueAtTime(h,n+.047),m.gain.setValueAtTime(0,n),m.gain.linearRampToValueAtTime(.203*u,n+.004),m.gain.linearRampToValueAtTime(.154*u,n+.047),m.gain.exponentialRampToValueAtTime(1e-4,n+.179+.088*s),d.connect(m).connect(this.sfx),d.start(n),d.stop(n+.28),this.afterEarth||this.hiss(n,.062,2700-1150*s,.102*u,this.sfx),(s>.44||!this.streak)&&this.note(n+.031,h*2,.213,.085*u,"sine",this.sfx,h*2,.006)}erode(t,e){const n=this.a;if(!n||this.lifting!=null||this.inOrbit||this.afterEarth||!this.running||this.settings.muted||!this.settings.effects||!(e>0))return;const s=n.currentTime;if(s<this.nextErode||n.state!=="running")return;const o=Math.random,r=Math.min(e,1);this.nextErode=s+.126-.07*r+o()*.049;const[a,c,l,f]=c0[t]||c0.soil,h=t==="water",u=f&&!h,d=.28*Math.sqrt(r)*(.71+o()*.36)*(s-this.previous<.11?.58:1),m=a*(.71+o()*.5+.13*r),g=c*(.84+o()*.37),x=n.createBufferSource(),p=n.createBiquadFilter(),_=n.createGain();if(x.buffer=this.noise,p.type="bandpass",p.Q.value=u?1.32:.72,p.frequency.setValueAtTime(m,s),p.frequency.exponentialRampToValueAtTime(m*(h?1.55:.47),s+g),_.gain.setValueAtTime(0,s),_.gain.linearRampToValueAtTime(l*d,s+(u?.002:.014)),_.gain.linearRampToValueAtTime(l*d*.32,s+g*.48),_.gain.exponentialRampToValueAtTime(1e-5,s+g),x.connect(p).connect(_).connect(this.terrain),x.start(s,o()*.6),x.stop(s+g),t!=="cloth"&&o()<.34+r*.48&&this.hiss(s+.012+o()*.041,.025+o()*.054,m*(1.16+o()*.88),.056*d,this.terrain),f&&o()<(h?.36:.69)){const v=f*(.66+o()*.83);this.note(s+o()*.029,v,h?.114:.052+o()*.042,.051*d,h?"sine":"triangle",this.terrain,v*(h?1.74:.59),.002)}}earth(){if(this.afterEarth||this.won||(this.afterEarth=!0,this.driftIndex=0,this.nearby.fill(0),this.ambience.fill(0),!this.a))return;const t=this.a.currentTime;if(this.cut(t),this.terrain.gain.setTargetAtTime(0,t,.015),this.next=t+4.52,this.restUntil=t+2.94,!(!this.running||this.settings.muted)&&(this.settings.effects&&(this.note(t,171,1.32,.384,"sine",this.sfx,31,.004),this.hiss(t,.92,580,.227,this.sfx)),!!this.settings.music)){this.ensemble.drum(t+.085,1.28,2.15),this.swell(t+.09,26,3.54,.21,"sine",this.score,26,.054);for(const[e,n]of[38,45,50,57,62,65,69,74].entries())this.ensemble.voice(t+.086+e*.013,n,3.46-e*.185,e<3?.226:.139,e<2?"brass":e<4?"bass":e<6?"alto":"cello",.091);this.ensemble.bell(t+.16,74,.112)}}chime(t=!1){if(!this.a)return;const e=this.a.currentTime;if(!t){if(this.afterEarth||this.settings.muted||!this.settings.effects)return;const n=(e<this.changeAt?this.lastChord:this.phrase)||Fr;this.note(e,139,.65,.185,"sine",this.terrain,41);for(const s of[2,3,4])this.note(e+(s-2)*.104,qe(n[s]+12),.79,.117,"sine",this.terrain);return}if(!this.won&&(this.won=!0,this.levels(),!this.settings.muted)){if(this.settings.music)for(const[n,s]of[38,45,50,57,62,69,74,78].entries()){const o=n*.124;this.swell(e+o,s,5.64-o,n<3?.108:.069,n<3?"sine":"choir",this.coda,s,.18)}this.settings.effects&&(this.note(e,139,.84,.219,"sine",this.sfx,44),this.note(e+.21,qe(74),2.06,.081,"sine",this.sfx))}}}const jt="#fff3d6",Yn="#43516c",$i="#253653",Ne="#31516d",Ba="#79bcd4",si="#e64f38",ka="#ffc353",Cn="#f3f5ee",Ta=[Ne,"#40596b","#90a5a2","#344957",Ne,"#d6b482","#4a606b",Ne],Bh=["#abda98","#e8987f","#fed777","#8bc9e1","#d8a3ce","#89cbb1","#fad6a9","#e7be85","#d87864","#8cb1e0","#a6ccb9","#e9dfb4","#ebb4a1","#b4a3da"];function __(i,t,e,n,s=2){const o=i.model(),r=(...h)=>o.box(...h),a=2.6+3.45*s,c=6,l=1.65;r(0,1.2,0,11.9,2.4,18,e),r(0,2.45,0,12.1,.25,18.35,jt),r(0,(a+2.6)/2,0,11.85,a-2.6,18,t),r(0,a,0,12.25,.65,18.75,jt);for(let h=0;h<c;++h){const u=5.4-h;r(0,a+.33+h*.85,0,u*2,.86,18,t);for(const d of[-1,1])r(d*u,a+.55+h*.85,0,1.11,.97,19.3,n),r(d*u,a+.55+h*.85,9.69,1.12,.97,.23,jt)}r(0,a+1.9,9.12,1.95,2.8,.27,jt),r(0,a+1.9,9.28,1.24,2.17,.09,e),r(0,a+1.9,9.36,.92,1.96,.08,Ne),r(0,a+1.8,9.42,1.5,.14,.09,jt),r(-3.8,a+1.7,-4,1.6,4.25,1.6,"#a95240"),r(-3.8,a+3.85,-4,1.95,.37,1.95,"#854435"),r(2.9,a*.46,-9.5,4.6,a*.92,1.4,e),r(2.9,a*.92,-9.67,5.1,.48,1.96,n),r(0,a+2.4,-9.17,2,1.94,.34,jt),r(0,a+2.4,-9.41,1.34,1.43,.23,Ne),r(1.7,1.1,9.04,5.6,2.02,.17,Yn);for(let h=0;h<4;++h)r(1.7,.44+h*.42,9.14,5.46,.26,.08,"#7a8996");r(l,(a+2.3)/2,9.6,6.5,a-2.3,1.35,e);for(let h=0;h<s;++h){const u=4.25+h*3.45;r(2.9,u-.1,-10.31,2.24,1.77,.3,Ne);for(const d of[-4,-1.13])r(d,u,-9.12,2.13,2.66,.32,jt),r(d,u,-9.37,1.71,2.24,.27,Ta[(s+2*h+(d<-3?1:0))%8]);r(l,u-1.72,9.92,6.97,.35,1.35,jt);for(let d=-1;d<=1;++d){const m=l+d*2.09;r(m,u,10.34,1.88,2.65,.21,jt),r(m,u,10.5,1.47,2.22,.15,Ta[(h*3+d+s)%8]),r(m,u+.47,10.62,1.47,.84,.1,Ba),r(m,u-.06,10.69,1.74,.15,.16,jt)}r(-3.75,u,9.12,2.77,2.87,.34,jt),r(-3.75,u,9.32,2.1,2.38,.26,h?Ne:n),r(-3.75,u+.54,9.47,1.72,.85,.08,Ba),h===0&&r(-3.75,2.7,9.32,2.09,.65,.24,n);for(const d of[-1,1]){for(const m of[-6,-3,4])r(d*5.95,u,m,.18,2.2,1.4,Ne);r(d*5.65,u,9,.45,3.6,.35,jt)}}r(l,a,9.66,7.07,.52,2.31,jt),r(l,a+.44,9.71,6.58,.38,2.01,n),r(-3.75,5.84,9.68,3.56,.48,1.74,e);for(let h=0;h<7;++h){const u=2.55-h*.34;r(-3.75,u/2,9.86+h*.42,3.24,u,.49,"#d3bda9");for(const d of[-1,1])r(-3.75+d*1.51,u+.22,9.86+h*.42,.28,1.23,.45,jt)}const f=i.model();return f.box(0,a/2,0,11.9,a,18,t),f.box(0,a+.7,0,12.3,1.52,19,n),f.box(0,a+2.32,0,7.8,2.26,19,n),f.box(0,a+4.17,0,3.4,1.8,19,n),f.box(1.5,a*.58,9.6,6.9,a*.79,2.1,jt),f.box(1.5,a*.59,10.78,5.45,a*.53,.48,Ne),f.box(-3.74,a*.43,9.2,2.45,a*.76,.58,e),f.far=i.model().box(0,a/2,0,11.9,a,18,t).box(0,a+1.4,0,12.3,3.5,19,n),f.farAt=178,o.far=f,o.farAt=21,o}function v_(i,t,e,n){const s=i.model(),o=n*4+4.5,r=parseInt(t.slice(1),16),a=["#555a60","#706c68","#5d6464","#44505a"][r%4],c=r%2?1:-1,l=c*5;if(s.box(0,o/2,0,21.8,o,21,t),s.box(0,o,0,22.42,1.13,21.58,jt),s.box(0,o+.68,0,20.35,.32,19.46,a),s.box(l,o+1.77,-5,6,2.4,5,"#d1c3ae"),s.box(l,o+3.01,-5,6.39,.39,5.38,"#928679"),s.box(-c*6,o+1.7,4,3.47,1.94,3.5,"#a4acbb"),s.box(-c*6,o+2.71,4,2.86,.27,2.86,Yn),s.box(-c*6,o+1.22,-1,1,.75,7,"#a39783"),n%2)for(let f=0;f<4;f++)s.box(c*5,o+1.2,1+f*2,6,.88,1.58,"#405663");else for(let f=0;f<3;f++)s.box(c*(3+f*2),o+1.43,6,1.44,1.7,1.44,"#a39584");s.box(0,2.1,10.5,20.8,4,.5,Ne);for(let f=-5;f<=5;++f)s.box(f*1.92,3.93,11.3,1.93,.8,2.39,f%2?e:jt),f%2===0&&s.box(f*1.92,1.88,10.93,.28,3.59,.4,jt);for(let f=0;f<n;++f){const h=6.5+f*4;s.box(0,h-1.95,10.6,21.89,.37,.4,jt),s.box(0,h-1.4,-11.43,6.7,.46,2.29,Yn),s.box(0,h-.41,-12.48,6.7,.31,.32,$i),s.box(f%2?2.53:-2.53,h-2.24,-11.65,.63,4.33,.69,$i);for(let u=-2;u<=2;u++){const d=r+f*11+u*5&7;s.box(u*4.1,h,10.6,2.54,2.54,.5,Ta[d]),s.box(u*4.1,h,-10.58,2.45,2.37,.41,Ta[7-d]),s.box(u*4.1,h+.75,10.94,2.56,.57,.28,Ba),s.box(u*4.1,h-1.2,10.94,2.82,.39,.52,jt);for(const m of[-1,1])s.box(m*10.9,h,u*4,.36,2.38,1.98,Ta[d+m&7])}}s.far=i.model().box(0,o/2,0,21.8,o,21,t).box(0,o,0,22.4,1.4,21.6,jt).box(0,o+.8,0,19.45,.21,18.7,a).box(l,o+1.77,-5,6,2.4,5,"#d1c3ae");for(let f=0;f<n;f++)s.far.box(0,6.5+f*4,10.6,18.85,2.51,.5,Ne),s.far.box(0,6.5+f*4,-10.6,18.85,2.51,.5,Ne);return s.far.far=i.model().box(0,o/2,0,21.8,o,21,t).box(0,o,0,22.4,1.4,21.6,jt).box(0,o+.8,0,19.45,.21,18.7,a),s.far.farAt=178,s.farAt=25,s}function Ar(i,t,e,n,{small:s=!1}={}){const o=b=>typeof b=="number"?b:parseInt(b.slice(1),16),r=(b,y)=>(o(b)&16711422)+(o(y)&16711422)>>1,a=r(n,t),c=r(e,t),l=r(e,r(e,"#dfdca3")),f=o(t)&2?-1:1,h=(o(t)>>4)%3-1,u=s?.16:.35,d=s?.16:8.49/26,m=s?.16:.284,g="#754d3a",x="#895f43",p=[[-7,12+h,-1,9.5,8],[6.5,13-h,0,10,9],[1,15,-5.5,11,9],[2.5,16,6,10,9],[-4,17,-3,12,9],[-2.5+h,20,2.5,12,9]];function _(b){const y=i.model(),M=(T,A,S,E,w,P,U)=>y.box(f*T*u,(A+w*.5)*d,S*m,E*u,w*d,P*m,U);if(b===2)return M(0,0,0,3,12,3,g),M(0,12,0,21,6,14,t),M(-2,18,1,16,5,16,c),M(-3,23,0,9,3,9,e),y;if(b===1){M(0,0,0,3,13,3,g),M(0,10,0,11,4,2,x);for(const[T,[A,S,E,w,P]]of p.entries())M(A,S,E,w,4,P-1,T%2?t:a),M(A-.5,S+4,E,w-3,2,P-3,T<3?c:e);return y}M(0,0,0,2.8,10,2.7,g),M(-.7,9,-.25,2.5,9,2.5,x),M(-3,8,0,5,2,2,g),M(-5,10,0,2,3,2,x),M(2,10,0,5,2,2,g),M(4,12,0,2,3,2,x),M(-.4,0,0,3.9,1.4,2.9,"#604333"),M(.8,0,1.25,1.5,.9,1.6,g),M(-.32,1,1.25,.72,6,.6,"#a37552"),M(-1,13,0,1.7,1.5,9,g),M(-1,14,-4,1.5,3,1.5,x),M(0,14,4,2.5,4,1.6,x);for(const[T,[A,S,E,w,P]]of p.entries()){const U=(T+o(t))%2?-1:1;M(A,S,E,w-3,2,P-3,n),M(A,S+1,E,w,3,P-4,a),M(A-.5,S+2,E,w-4,2,P,t),M(A+.5,S+4,E,w-3,1,P-3,T%2?c:t),M(A-U*2,S+5,E-1,w*.29,1,P*.31,T<2?c:e),M(A+U*2,S+5,E+1.5,2+T%2,1,2.2,T<3?e:l),M(A+U*(w*.5-2),S+2,E+2,3,2,3,T%2?t:c),M(A-U*2,S+3,E+P*.5-1,2,2,2.2,T<2?t:c),M(A+U*(w*.5-.94),S+3,E-1.5,1.8,2,1.8,U>0?t:c)}return y}const v=_(0);return v.far=_(1),v.farAt=s?4:12,v.far.far=_(2),v.far.farAt=s?10:25,v}function b_(i){const t=i.model();for(const c of[-1,1])t.box(c*.92,.31,0,.16,.62,.76,$i),t.box(c*.92,.86,-.34,.16,.73,.14,$i);for(let c=0;c<3;c++)t.box(0,.6,-.27+c*.27,2.42,.15,.22,"#bd6f3e");t.box(0,1.03,-.38,2.42,.44,.18,"#d98f49");const e=i.model();e.box(0,.59,0,.57,1.18,.57,Yn).box(0,3,0,.29,5.9,.29,$i).box(0,5.8,0,1.33,.36,1.33,$i).box(0,6.47,0,.92,1.32,.92,"#ffedb1").box(0,7.2,0,1.45,.3,1.45,Yn).box(0,7.49,0,.79,.38,.79,$i);const n=i.model().box(0,.58,0,.69,1.12,.69,si).box(0,.73,0,1.18,.38,.43,si).box(0,1,0,.84,.15,.83,jt).box(0,1.22,0,.54,.3,.54,si),s=i.model().box(0,.89,0,1.13,1.73,1.2,"#285b99").box(0,1.2,.62,.98,.25,.09,$i).box(0,1.52,.73,1.13,.31,.37,"#4780c0").box(0,.69,.62,.66,.45,.08,Cn),o=i.model().box(0,1.04,0,2.88,1.23,1.73,"#f0c28d").box(0,1.72,0,3.24,.26,1.88,jt).box(0,2.85,0,.13,2.23,.14,Yn);for(const c of[-1,1])for(const l of[-1,1])o.box(c*.96,.5,l*.79,.83,.78,.39,$i),o.box(c*.96,.53,l*1.04,.32,.34,.12,jt),o.box(c*1.05,3.76,l*1.05,2.1,.45,2.1,c===l?jt:si),o.box(c*.66,4.17,l*.66,1.32,.39,1.32,c===l?jt:si);const r=i.model().box(0,1.08,0,3.65,.26,1.74,"#ce8046");for(const c of[-1,1])r.box(0,.57,c*1.43,3.65,.23,.67,"#ad6b37"),r.box(c*1.35,.38,0,.37,.72,2.98,"#854a36"),r.box(c*1.35,.81,0,.33,.58,1.42,"#854a36"),r.box(c*1.19,1.42,-.42,.33,.4,.3,si);r.box(0,1.36,0,1.02,.38,.92,jt).box(0,1.63,0,.98,.15,.91,ka);const a=i.model().box(0,.73,0,3.67,1.45,2.67,"#498458").box(0,1.56,0,3.15,.88,2.12,"#64aa52");for(let c=0;c<5;++c)a.box(i.random()*2.64-1.32,2,i.random()*1.66-.83,.42,.35,.46,c%2?"#f98187":jt);return{bench:t,lamp:e,hydrant:n,mail:s,cart:o,table:r,shrub:a}}function Rf(i,t,e=!1){const n=i.model();n.box(0,.78,0,2.05,.81,4.4,t),n.box(0,.4,0,1.87,.23,4.45,Yn),e?(n.box(0,1.61,-.71,2.08,1.5,3.07,t),n.box(0,1.63,1.25,1.99,.91,1.37,Ne),n.box(0,2.17,1.21,2.12,.34,1.35,t),n.box(0,1.5,-.68,2.16,.37,2.81,ka)):(n.box(0,1.49,-.34,1.85,.79,2.64,Ne),n.box(0,1.99,-.34,1.96,.24,2.57,t),n.box(0,1.51,-.19,1.96,.8,.22,t));for(const s of[-1,1]){n.box(s*.67,.91,2.21,.54,.31,.11,"#fff2b5"),n.box(s*.63,.91,-2.22,.68,.31,.12,"#ff6449");for(const o of[-1,1])n.box(s*.94,.43,o*1.37,.4,.77,.82,$i)}return n.farAt=38,n.far=i.model().box(0,.78,0,2.15,.95,4.42,t).box(0,1.59,-.36,1.94,1,e?3.6:2.65,e?t:Yn),n}function M_(i){const t=i.model(),e="#aa372a";t.box(0,.7,0,3.19,.89,9.35,Yn),t.box(0,1.68,0,3.32,1.47,9.25,e),t.box(0,1.05,0,3.49,.22,9.38,ka),t.box(0,2.39,0,3.58,.23,9.44,ka),t.box(0,3.13,0,3.03,1.59,8.94,Ne),t.box(0,4.06,0,3.67,.44,9.92,jt),t.box(0,4.39,0,3.74,.22,10.03,e),t.box(0,4.74,0,2.08,.51,7.07,"#946d48"),t.box(0,5.05,0,2.27,.26,7.45,jt);for(const n of[-1,1]){for(let s=-3;s<=3;++s)t.box(n*1.58,3.18,s*1.51,.23,1.57,.22,jt);t.box(0,3.12,n*4.47,.25,1.57,.22,jt),t.box(0,1.86,n*4.69,.77,.77,.21,"#ffd16d"),t.box(0,1.86,n*4.83,.53,.53,.12,Cn),t.box(n*1.68,1.7,0,.15,.71,2.48,jt)}return t}function y_(i,t,e){const n=i.model(),s=t==="Container Ship",o=t==="Ferry",r=s?132:o?49:20,a=r*(s?.22:.34),c=r*.082;n.box(0,.12,-r*.69,a*1.2,.32,r*.63,"#b8f6f6");for(const l of[-1,1])n.box(l*a*.61,.09,-r*.4,a*.24,.25,r*.59,"#d4ffff",-l*.25),n.box(l*a*.72,.08,-r*.77,a*.31,.24,r*.46,"#8be5ed",-l*.22),n.box(l*a*.37,.06,r*.22,a*.54,.31,r*.26,"#d6fbfa");if(n.box(0,c*.34,-r*.04,a,c*.84,r*.84,s?si:e),n.box(0,c*.68,r*.425,a*.65,c*.62,r*.15,s?Yn:Cn),n.box(0,c*.9,-r*.04,a*1.04,c*.58,r*.87,s?Yn:Cn),s){n.box(0,c*1.92,-46,26,19,14,Cn).box(0,c*2.41,-46,30,4.3,16,Ne).box(0,c*2.77,-46,32,4.7,17,Cn).box(0,c*3.36,-47,8,12,8,si);const l=[ka,si,"#0e827e","#f0854a","#547ba1",jt];for(let f=-1;f<2;++f)for(let h=0;h<6;++h){const u=9+((f+h)%3===0?8:0);n.box(f*9.3,c+u/2,-30+h*13.5,8.68,u,12.38,l[Math.floor(i.random()*6)])}}else if(o)n.box(0,7,0,15,5,38,Cn).box(0,8,0,15.6,2,37,Ne).box(0,11,0,12,4,31,Cn).box(0,11.4,0,12.65,1.72,31.26,Ne).box(0,13.8,0,13.42,.98,32,Cn).box(0,16,-6,5,5,6,e);else{n.box(0,10,1,.58,19,.58,Yn);for(let l=0;l<6;++l){const f=8-l*1.18;n.box(0,4.44+2.61*l,.8-f/2,.68,2.68,f,l===1||l===4?e:Cn),l<4&&n.box(0,4.29+2.89*l,1.6+f*.36,.68,2.96,f*.68,jt)}}return n}function S_(i){const t=i.model();t.box(0,.4,0,6,6,45,Cn).box(0,.47,23,4.54,4.67,5,Cn).box(0,1.53,24.38,4.79,1.54,2.56,Ne).box(0,5.68,-19.71,1.47,9.7,7.12,si).box(0,10,-22,1.5,4.94,4.13,si).box(0,.6,-17.7,18,.96,4.19,Cn);for(const e of[-1,1]){t.box(e*3.02,.59,1,.28,.84,33,Ba);for(let n=0;n<5;++n)t.box(e*(4.88+n*4.55),0,3.9-n*2,4.63,1.46,10-n*1.13,Cn);t.box(e*24.43,.91,-4.2,1.61,2.41,5.21,si).box(e*11,-2,2,3.53,3.61,8,Yn).box(e*11,-2,6,3.61,3.61,.96,Ba)}return t}function E_(i){const t={};function e(x,p,_,v,b,y=1){const M=i.model();b((A,S,E,w,P,U,B,H)=>M.box(A*.005,(S+P/2)*.005,E*.005,w*.005,P*.005,U*.005,B,H)),t[x]={m:M,size:_,name:p,width:v,gain:y}}function n(x,p,_,v,b,y=Math.ceil(v*.38)){x(0,p,0,2*v,_,2*(v-y),b);for(const M of[-1,1])x(0,p,M*(v-y/2),2*(v-y),_,y,b)}const s="#482b45",o="#7a3730",r="#bd5b22",a="#eea246",c="#fff0bb",l="#e3233b",f="#38903c",h="#86c43b",u="#fff9e7",d="#9cd0df",m="#fff5dc";e("crust","Toast Crumb",.012,.015,x=>{x(0,0,0,3,1.5,2,r),x(.5,1.5,0,2,1,2,"#ffc347")},2.5),e("crumb","Crumb",.0095,.012,x=>{x(0,0,0,2,2,2,a),x(-.5,2,.5,1,.35,1,c)},2.7),e("cheese","Cheddar",.023,.028,x=>{x(0,0,0,5,3,4,"#ff9e00"),x(0,3,0,5,1,4,"#ffcd23"),x(1,4,-.5,1,.1,1,a),x(-1,4,.5,1,.1,1,a),x(-1,1,2,1,1,.2,"#e78809")},1.7),e("blueberry","Blueberry",.018,.023,x=>{x(0,0,0,4,3,4,"#4343a4"),x(0,3,0,3,1,3,"#5a73d9"),x(.3,4,-.2,1.3,.35,1.3,"#272967"),x(-1,3.9,.6,1,.3,.9,"#91d9f6")},1.5);for(const[x,p,_]of[["red","#e53163","#ff9aa5"],["aqua","#00a89b","#57ffc7"],["lime","#73bb23","#d0ff4d"],["purple","#8b4eb5","#ff92fa"]])e(x,"Jelly Bean",.015,.021,v=>{v(0,0,0,3.8,2,2,p),v(-.4,2,.1,2.5,1,1.8,p),v(-1,2.95,-.3,1.1,.22,.7,_)},1.7);e("mallow","Marshmallow",.023,.029,x=>{n(x,0,4.8,2.7,"#ffd6b9",1),n(x,2,3,2.75,"#fff8ee",1)},1.4),e("cracker","Cracker",.028,.036,x=>{x(0,0,0,7,1,7,"#b35e22"),x(0,1,0,6.5,.5,6.5,"#ffba36");for(const p of[-1.7,1.7])for(const _ of[-1.7,1.7])x(p,1.5,_,.8,.1,.8,"#d27a26");x(.3,1.5,-.2,.8,.2,.8,m)},1.2),e("cherry","Cherry",.024,.032,x=>{x(0,0,0,5,4,5,"#bf1135"),x(0,4,0,4,1,4,"#f62345"),x(-1.4,4.95,.5,1,.3,1,"#ffabb7"),x(0,5,-.4,.7,3,.7,f),x(.65,7.3,-.4,.7,2,.7,f),x(2.3,8.6,-.4,3,.7,2,h)},1.5),e("strawberry","Strawberry",.037,.051,x=>{x(0,0,2,5,4,7,"#ba1637"),x(0,1,0,7,5,8,l),x(0,2,-1.5,8,4,5,"#ed1535"),x(0,6,-1,6,1.5,6,"#ff4040");for(const[p,_]of[[-1.8,-.7],[1.8,-.7],[0,1]])x(p,7.5,_,.7,.25,1,"#ffe277");for(const p of[-1,1])x(p*1.7,6,3.2,.7,.24,.9,c),x(p*3.6,3.9,1.4,.25,1,.6,c),x(p*3.35,6,-2,3,1,1.5,f);x(0,7.4,-3.5,6.5,.9,2,f),x(0,7.55,-3.5,2,1,5,h),x(0,8,-4.5,1,2,1,f)}),e("orange","Orange Slice",.053,.073,x=>{n(x,0,2,7,"#ff8700",2.7),n(x,2,.58,6.5,"#ffed97",2.5),n(x,2.58,.3,5.8,"#ffab0d",2.1);for(let p=0;p<4;p++)x(0,2.88,0,12,.25,.5,"#fff4a8",p*Math.PI/4);x(0,3.1,0,2,.23,2,c)}),e("watermelon","Watermelon",.089,.122,x=>{for(let p=0;p<6;p++)x(0,.4,-8+p*3,2+p*4,4,3,p%2?"#fc3449":"#ff4350");x(0,0,8.75,22,4.4,1.5,"#e7f7a6"),x(0,0,10.5,22,4.4,2,f);for(const p of[-8,-4,0,4,8])x(p,3.8,10.5,2,.7,2.1,"#82bf38");for(const[p,_]of[[0,-4],[-2,-.5],[2.5,0],[-5.5,4],[-.5,4],[5,4]])x(p,4.4,_,.95,.28,1.65,s)}),e("cookie","Choc Chip Cookie",.056,.077,x=>{n(x,0,1.8,7.5,r,3),n(x,1.8,1,7.2,"#f3a643",3);for(const[p,_]of[[-2.3,-5],[2,-3.4],[-4.6,-.8],[-.4,.7],[4.7,.4],[-3.5,4.2],[2,4.6]])x(p,2.78,_,1.85,.58,1.85,o,p*.22)});function g(x,p){n(x,.1,1.5,p,d),n(x,1.6,.56,p,m),n(x,2.16,.24,p-1.2,"#67becf"),n(x,2.4,.3,p-2,"#fffbea")}return e("plate","Porcelain Plate",.117,.175,x=>g(x,17)),e("donut","Pink Doughnut",.079,.106,x=>{for(const[p,_,v,b]of[[0,1,r,9],[1,4,a,10],[5,1.5,"#f35989",10],[6.5,1,"#ff8cba",9]])for(const y of[-1,1])x(y*(b+3)*.5,p,0,b-3,_,12,v),x(0,p,y*(b+6)*.5,12,_,b-6,v),x(0,p,y*4.5,6,_,3,v);for(let p=0;p<13;p++){const _=p*2.4,v=p%2?5.4:7.4;x(v*Math.sin(_),7.5,v*Math.cos(_),1.9,.5,.8,["#fff476","#42eee9",u,"#d11149"][p%4],_*3)}for(const p of[-3,2])x(p,3+p*.25,10,2,3,.6,"#f5598b")}),e("sandwich","Deli Sandwich",.108,.153,x=>{for(const p of[.2,11.5])x(0,p,0,23,3.1,20,r),x(0,p+1,0,21,2.25,18,"#ffe391");x(0,3.3,0,24,2.2,22,"#fc8094"),x(0,5.5,0,24,1.5,22,"#ffc308",-.21),x(0,7,0,22,2.5,22,"#dec54c");for(const p of[-5.25,5.25])x(p,7,6.5,9,2.5,11,l);for(let p=0;p<5;p++)x((p-2)*4.7,9.5,p%2?.6:-1,5,2,23,p%2?f:h,(p-2)*.09),x(p*4-8,14.8,Math.sin(p*4)*6,1.6,.2,1,a);x(0,14.75,0,.7,8,.7,"#b67244"),x(0,16.5,0,4,4,4,"#7cab13"),x(0,17.5,2,2,2,.5,l)}),e("croissant","Croissant",.085,.118,x=>{for(let p=-2;p<=2;p++){const _=Math.abs(p);x(p*4.6,0,_*_*1.6,5.8,8-_*2,12-_*3,_%2?r:"#d97821",-p*.3),x(p*4.6,8-_*2,_*_*1.6,4.8,1,8-_*2,"#ffb239",-p*.3),x(p*4.6,8.98-_*2,_*_*1.6,1.5,.4,6-_*2,"#ffce64",-p*.3)}}),e("apple","Apple",.068,.09,x=>{n(x,0,3,7,"#bc2331"),n(x,3,10,8,"#d02135"),n(x,13,2,7,"#f3393e"),x(0,15,0,2,4,2,o),x(3,17,0,6,1,3,f,.4),x(-4,13,3,2,2.6,3,"#ff9381")}),e("mug","Coffee",.091,.138,x=>{g(x,13),n(x,2.7,2,7,d),n(x,4.7,11,8,u),n(x,15.7,.5,6.7,"#88462a");for(const p of[6,13])x(10.5,p,0,5,1.7,3,u);x(12.5,7,0,1.5,7,3,u),x(0,16.2,0,5,.3,3,"#edbf7e");for(const p of[-2,2])x(p,16.2,-2,3,.3,2,"#edbf7e");x(0,16.2,2,2,.3,2,"#edbf7e")}),e("soda","Lemon Soda",.081,.074,x=>{n(x,0,24,6,d,2),n(x,1.5,21,6.5,"#0a899c",2),n(x,5,15,6.6,"#11bdd4",2),x(0,8,6.7,8,8,1,"#ffd630"),x(2,15,6.7,5,2,1.1,h),x(0,24,2,5,.5,4,s),x(0,24,-1,3,.8,5,u)}),e("fork","Fork",.069,.13,x=>{x(0,0,4,3,1.2,22,"#78a4c4"),x(0,1.2,5,2,.25,19,"#b5dbf5"),x(0,0,-7,7,1.2,4,"#8fb9d5");for(const p of[-3,-1,1,3])x(p,.5,-11,1,.7,5,"#bdd7e3")}),e("juice","Orange Juice",.094,.09,x=>{x(0,0,0,15,21,14,"#f78124"),x(0,3,0,15.1,15,14.2,"#ffc11f"),x(0,20,0,15.3,2,14.4,u),x(0,7,7,9,9,1,u),x(0,8,7.5,7,6,1,"#ff8c00"),x(2,14,7.6,4,2,1,f);for(let p=0;p<6;p++)x(3,22+2*p,-2,1.5,2,1.5,p%2?u:"#db153f");x(5,33,-2,5.5,1.5,1.5,u)}),e("ant","Ant",.012,.017,x=>{x(0,.3,-1,1.3,1,1.3,"#412431"),x(0,.3,.7,.9,.8,2.2,"#3b2329");for(const p of[-.45,.5])x(0,.1,p,2.9,.35,.3,"#412431")}),t}function V1(i){const t={};function e(m,g,x,p,_,v,b=1){const y=i.model();v((T,A,S,E,w,P,U,B)=>y.box(T*_,(A+w/2)*_,S*_,E*_,w*_,P*_,U,B)),t[m]={m:y,size:x,width:p,name:g,gain:b}}const n="#fff6e1",s="#f4a35d",o="#2b719e",r="#43c6bb",a="#13635a",c="#2b344a",l="#ffba2e",f="#a55836",h="#e53647",u="#61b438",d=[-1,1];e("basket","Picnic Basket",.32,.46,.02,m=>{m(0,0,0,20,12,14,"#a35327"),m(0,10,0,18,2.2,12,"#6c3b29");for(let g=1;g<10;g+=2)m(0,g,0,20.5,1.35,14.5,"#d58936");for(let g=-8;g<=8;g+=4)m(g,1,0,1.1,10,14.8,s);for(const g of d)m(g*10,10,0,1.5,2,15.5,s),m(0,10,g*7,20,2,1.5,s),m(0,9,g*7.7,1.3,8,1.2,f),m(0,16,g*6.5,1.3,3,1.5,f);m(0,18,0,1.3,1.3,12,f),m(-4,12,4.5,6,.9,7.5,n),m(-4,7,8,6,5.5,.9,n);for(const g of[-6,-3])m(g,12.8,4.5,1.5,.2,7.5,h),m(g,7,8.5,1.5,6,.2,h);m(4,12,-3,4,4,4,a),m(4,16,-3,2,4,2,a),m(4,19,-3,2.2,2,2.2,h),m(5,12,3,3.5,7,3.5,"#e09a43");for(const g of[13,15,17])m(5,g,4.8,3,.75,.3,"#ffd880");m(-5,12,-2,5,3,5,h),m(-4,15,-2,3,.6,2,u)},1.22),e("cooler","Ice Chest",.42,.56,.02,m=>{m(0,0,0,26,16,18,o),m(0,2,0,26.1,13,18.1,"#2795cc"),m(0,15,0,27,3,19,n),m(0,17,0,26,2,18,"#b8e9ec");for(const g of d)m(g*13.4,9,2,2,1.6,8,n),m(g*13.4,5,5,2,6,2,n),m(g*9,13,9.3,3,4,1,c);m(0,7,9,7,4,1,n),m(0,8,9.5,5,2,.5,h)},1.4),e("camera","Instant Camera",.128,.17,.01,m=>{m(0,0,0,16,8,9,"#2b344a"),m(0,4,0,16,7,9.1,"#f7ebcf"),m(0,10,0,7,3,8,n),m(0,11,4.1,5,2,1,"#94d6e0"),m(0,2,5,8,8,2,c),m(0,3,6.5,6,6,1.5,"#447499"),m(0,4,7.3,4,4,.2,c),m(-1,6,7.5,1.5,1.5,.3,"#93ffff"),m(-5,11,1,2,1,3,h);for(let g=0;g<3;g++)m(6,5+g*1.2,4.5,3.5,1.2,.4,[r,l,h][g])},1.3),e("radio","Radio",.237,.29,.015,m=>{m(0,0,0,19,10,6,"#e1434d"),m(0,1,2.9,17,8,.7,"#ffda8d"),m(-3.6,2,3.6,7,6,.8,c);for(let g=0;g<4;g++)m(-3.6,2.45+g*1.35,4,7,.35,.3,"#778093");m(4.5,6,3.5,6,2,1,c),m(3.3,6,4,.5,2,.3,h);for(const g of d)m(g*6,10,0,1,3,1.5,c),m(4.6+g*1.8,2,3.9,2,2,1.5,n);m(0,12.5,0,12,1,1.5,c),m(-8,10,-1,.5,5,.5,n)},1.4);for(const[m,g]of[["book",r],["novel","#cf4861"]])e(m,"Paperback",.167,.22,.01,x=>{for(const p of[0,3])x(0,p,0,16,.5,22,g);x(0,.5,0,15,2.5,21,n),x(-7.7,0,0,.9,3.5,22,g),x(.5,3.5,-6,10,.15,2,n),x(.5,3.5,-3.5,7,.15,1,n),x(0,3.5,3,6,.15,6,l),x(2,3.5,5,8,.2,2,c),x(3,2,11,2,.5,3,h)},1.2);e("pack","Backpack",.325,.36,.02,m=>{m(0,0,0,15,18,10,"#14778e"),m(0,5,0,16,12,10.5,"#2395a4"),m(0,18,0,13,2,9,"#3397b4"),m(0,2,6,12,7,4,r),m(0,8,8,11,1,.5,a),m(0,12,5.5,5,3,.9,s);for(const g of d)m(3*g,20,0,1.5,2,1.5,c),m(4*g,2,-6,2,15,2,c),m(8*g,1,0,2,6,6,o);m(0,21.5,0,7,1,1.5,c)}),e("hat","Sun Hat",.244,.33,.02,m=>{m(0,0,0,16,1,11,"#ffcc65"),m(0,0,0,11,.95,16,"#ffcc65"),m(0,1,0,9,2,9,"#d22551"),m(0,3,0,9,3,9,"#e3993f"),m(0,6,0,8,1,8,"#ffc366"),m(5,1,1,1.5,2.5,5,h)}),e("ball","Soccer Ball",.18,.228,.02,m=>{m(0,0,0,7,11,7,n),m(0,2,0,11,7,7,n),m(0,2,0,7,7,11,n),m(0,11,0,3,.3,3,c),m(0,4,0,11.4,3,3,c),m(0,4,0,3,3,11.4,c);for(const g of d)for(const x of d)m(g*3,7.5,x*3,2,2,2,c)},1.3),e("tennis","Tennis Ball",.062,.078,.01,m=>{m(0,0,0,5,7,5,"#b7dc17"),m(0,1,0,7,5,5,"#bfdf19"),m(0,1,0,5,5,7,"#b3ce21"),m(0,0,0,.8,7.4,5.1,n),m(0,1,0,.8,5,7.3,n)}),e("frisbee","Frisbee",.19,.25,.02,m=>{m(0,0,0,12,1.6,8,h),m(0,0,0,8,1.55,12,h),m(0,1.6,0,9,.4,7,"#ff6040"),m(0,2,0,5,.2,5,n),m(0,2.2,0,3,.2,3,"#ff9141")}),e("bone","Dog Treat",.108,.155,.01,m=>{m(0,.4,0,11,3,3,"#e69c46");for(const g of d)for(const x of d)m(g*5.7,0,x*1.7,4,4,3.5,"#f9c462")}),e("ladybug","Ladybug",.026,.036,.004,m=>{m(0,.5,1,6,3,6,"#e01832"),m(0,0,-2.8,4,3,2,c),m(0,3,1,.5,.7,6,c);for(const g of d){for(const x of[-.6,2])m(g*1.8,3.5,x,1.1,.25,1,c);m(g*1.2,3,-3,.8,.4,.7,n)}}),e("grass","Grass",.043,.059,.008,m=>{m(-2,0,0,2,4,1,"#57ab3c"),m(0,0,.5,2,6,1.5,"#74b637"),m(2,0,-1,1.5,3,2,"#4d9736"),m(0,6,.5,2,1.3,1.5,"#c5df4d")},.77),e("leaf","Leaf",.044,.07,.01,m=>{m(0,0,0,3,.5,6,"#e7a537"),m(0,0,-.5,5,.6,3,"#ffbc39"),m(0,.6,1,.65,.3,6,"#bf7226")}),e("stone","Pebble",.087,.123,.015,m=>{m(0,0,0,8,2,6,"#7f8b99"),m(.5,2,0,6,1.6,4.5,"#adb1ab")});for(const[m,g,x]of[["daisy","Daisy",n],["poppy","Poppy","#ff5936"],["aster","Aster","#b87bed"]])e(m,g,.068,.087,.01,p=>{p(0,0,0,1,8,1,"#468f34"),p(-1.7,3,0,3,1,2,u),p(1.2,1,-1,2,1,3,"#359845"),p(0,8,0,8,1.2,3,x),p(0,8,0,3,1.15,8,x),p(0,9,0,2.8,1.3,2.8,m==="poppy"?c:l)});for(const[m,g,x,p]of[["corgi","Corgi","#df772b","#fff4d7"],["lab","Labrador","#533c37","#b17c4e"],["pup","Puppy","#ffe5bf","#bd692c"]])e(m,g,.435,.64,.033,_=>{for(const v of d)for(const b of d)_(v*2.9,0,b*4,2.7,6,3,p);_(0,4,0,9,6,14,x),_(0,3,2,8,3,9,p),_(0,6,6,9,4.5,4.5,"#228aae"),_(0,8,8,10,8,8,x),_(0,8,12,6.5,3.5,4,p),_(0,11,14,3,2,1.8,c),_(0,7,14,2,1.5,.8,"#ff6477"),_(0,11,10,2,5.2,4.5,p);for(const v of d)_(v*3,11.8,12,1.4,1.8,.8,c),m==="lab"?_(v*5,8.8,7.5,2,7,5,x):(_(v*3.5,16,7,3.4,4,2.5,x),_(v*3.6,16,8.5,2,2.5,.7,"#fb9892"));_(0,7,-8,2.7,4,3,x),_(0,10,-10,2.6,4,2.7,p)},1.35);e("pigeon","Pigeon",.218,.3,.023,m=>{m(0,1,0,5,4,8,"#a5b3c2"),m(0,2,-4,4,1.6,5,"#5d6580"),m(0,4,3,4,4.5,4,"#42576e"),m(0,4.3,3,4.1,1.75,4.1,"#148377"),m(0,6,5.5,1.6,1.4,2,s);for(const g of d)m(g*2.7,2.6,-.5,1.5,1.7,6.5,"#7985a2"),m(g*2,6.7,4,.5,.9,.9,c),m(g*1.5,0,1,1.3,1,3,h)});for(const[m,g,x,p,_]of[[0,h,"#af623b","#352533",n],[1,s,"#ffc392","#582b21",h],[2,r,"#b96d44","#40252a",null],[3,"#904cbd","#ffcc94","#e09137",null],[4,"#5199d5","#8d493a","#34212c",l]])e("person"+m,"Park Visitor",.91,.63,.067,v=>{for(const b of d)v(b*1.6,0,b*1.5,2.5,1.65,4,n),v(b*1.6,1.65,b*.9,2.3,6,2.8,c),v(b*1.6,7,0,2.3,2.3,3,c),v(b*4,12,-b*.5,2.15,4,3,g),v(b*4,9,-b*1.5,2,3.6,2.5,x);v(0,9,0,6,7.5,4,g),v(0,16,0,3.5,2,3,x),v(0,17,0,7,6.5,6,x),v(0,22.5,0,7.4,2.5,6.5,p),v(0,18,-2.4,7.5,6,2,p),_?(v(0,23,0,7.8,2.5,7.5,_),v(0,22.8,4,7.9,1,4.5,_)):(v(-3,19,1,2,5,4,p),v(0,22,-3,6,5,4,p));for(const b of d)v(b*1.6,19.6,3,1,1.6,.4,c);v(0,10,-2.6,5,6,2.6,m%2?o:"#b45234")});e("bench","Park Bench",1.23,1.91,.075,m=>{for(const g of[-10,10]){for(const x of[-2.5,2.5])m(g,0,x,1,8,1,c);m(g,7.5,0,1.25,1,7,c),m(g,4,0,1,1,7,c),m(g,5,-3,1,8,1,c)}for(let g=0;g<4;g++)m(0,5,g*1.5-1.7,25,1,1.36,"#b66332"),m(0,g*1.6+7,-2.3,25,1.45,.8,g%2?"#c97939":"#af5728");m(0,10.2,-1.84,4,1.25,.2,"#e4ae5f")},1.22),e("bin","Litter Bin",.72,.63,.055,m=>{m(0,0,0,10,14,10,a),m(0,14,0,11,2,11,r),m(0,16,0,8,.2,8,c);for(const g of[-4,-2,0,2,4])m(g,1,0,1,12,10.45,"#234658")}),e("lamp","Park Lamp",1.59,.64,.093,m=>{m(0,0,0,5,2,5,c),m(0,2,0,3,6,3,"#35526c"),m(0,7,0,1.35,22,1.35,c),m(0,26,0,2.5,1,2.5,"#d39238"),m(0,28,0,4,2,4,c),m(0,30,0,5,5,5,"#fff0ae"),m(0,35,0,7,1.5,7,c),m(0,36.5,0,4,1.5,4,"#35526c"),m(0,38,0,1.4,1.6,1.4,c)}),e("parasol","Sun Umbrella",1.66,2.28,.1,m=>{m(0,0,0,7,1,7,c),m(0,0,0,.8,23,.8,"#f1c795");for(let g=-2;g<=2;g++){const x=Math.abs(g),p=x%2?n:h;m(g*4.5,19-x,0,4.5,2,22-x*x*1.7,p),m(g*4.5,20-x,0,4.5,2,14-x*x*1.7,p),m(g*4.5,21-x,0,4.5,2,7.5-x*x*1.7,p)}m(0,23,0,2,1.5,2,l)}),e("table","Picnic Table",1.48,2.13,.1,m=>{for(const g of d){m(0,4,g*6,21,1,3,"#ce8447"),m(g*7,2.8,0,1,1.2,14,f);for(const x of d)m(g*7,0,x*4.5,1,4,1.5,f),m(g*7,4,x*3,1,3,1.5,f)}for(let g=-2;g<=2;g++)m(0,7,g*1.53,21,1,1.42,g%2?"#c46c29":"#d8893f")});for(const[m,g,x,p,_,v]of[["bush","Shrub","#315f3b","#497e42","#679b4b","#9ebf61"],["roses","Rose Bush","#235f47","#387a50","#54934b","#89b156"]]){e(m,g,.55,.81,.075,y=>{if(y(0,0,0,7,2,6,x),y(-2,1,-1,6,3,6,p),y(2,1,.5,6,3,5,p),y(-1,2,3,6,2,3,p),y(1,2,-3,5,3,3,_),y(3,3,2,3,2,4,_),y(-2,4,0,5,2,6,_),y(.5,4,1,3,2,4,_),y(-2,6,-1,2.5,1,2,v),y(.5,6,1.5,2,1,1.5,v),y(2.75,5,-2.5,1.5,1,2,v),y(-2.5,4,3,2,1.5,2,v),y(4,2,-1.5,1.8,2.5,2,_),y(-4,3,-2.5,1.5,1.6,2,v),y(-.5,2.5,4,1.5,1,1.1,_),y(2.6,5,2,1.2,.8,1,v),m==="roses"){for(const[M,T,A]of[[-2.5,6,1],[2,5,3],[.5,5,-3]])y(M,T,A,1.7,1.3,1.7,"#dd4763"),y(M-.25,T+1.3,A-.15,1.2,.7,1.1,"#ff9791");y(3.6,4,-.25,1,1.3,1,"#ff7874")}},1.1);const b=t[m].m;b.farAt=2,b.far=i.model().box(0,.115,0,.68,.23,.53,p).box(-.08,.31,.02,.51,.16,.57,_).box(.27,.3,-.02,.19,.14,.38,_).box(-.11,.45,-.04,.32,.12,.31,v),m==="roses"&&(b.far.box(-.16,.46,.2,.14,.14,.14,"#e46176"),b.far.box(.18,.455,-.13,.14,.13,.14,"#ff8980"))}t.cypress={name:"Monterey Cypress",size:2.5,width:3.72,gain:1.22,m:Ar(i,"#387b5a","#7ba75b","#1e5645",{small:!0})};for(const[m,g,x,p,_,v,b]of[["blossom","Flowering Plum","#874a65","#af6682","#cc8096","#ea9faa","#ffd2c6"],["oak","Coast Live Oak","#315c35","#467e3e","#60963d","#83ac52","#aac564"]]){const y=m==="blossom";e(m,g,2.5,3.72,.16,T=>{const A=y?"#6c4540":"#725036",S=y?"#80504a":"#8b6344";T(-.3,0,0,3.9,1.5,2.9,"#594335"),T(.9,0,1.1,1.4,1,2.2,A),T(0,1,0,y?2.5:3.1,9,2.7,A),T(-.48,1.5,1.25,.78,5.5,.6,S),T(-.5,9,-.5,2.5,8,2.4,S),T(-2.4,7,-.4,3,2.5,2.1,A),T(-4,9,-1,2.8,2.5,2,S),T(-5.5,11,-1,2.3,3,2,A),T(2,9,0,3.6,2,2,A),T(4,11,0,2.5,2.5,2.3,S),T(5,13,0,2,3,2,A),T(-1,12,-2.5,2,2,4,A),T(-1,14,-4,2,3,2,S),T(1,12,2,2,2,4.5,A),T(1,14,4,2,3,2,S);for(const[E,w,P,U,B,H,L]of[[-6.75,12,-1,10,10,9,1],[6.5,14,-1,10,11,10,-1],[-.75,15,-5,11,11,10,1],[1.5,15,5.7,12,10,10,-1],[-5,18,4,10,10,9,-1],[y?0:-1,19,-1,13,12,12,1]])T(E,w,P,U-4,2,H-4,x),T(E,w+2,P,U,B-6,H-4,p),T(E,w+2,P,U-4,B-6,H,p),T(E,w+B-4,P,U-3,2,H-3,_),T(E-L,w+B-2,P-1,U-6,1,H-5,v),T(E-2*L,w+B-1,P-1.5,2,1,2,b),T(E+L*(U*.5-2),w+B-5,P+2,3,2.5,4,L>0?v:_),T(E+L,w+B-3,P+H*.5-2.1,2,2,3,y?b:v),T(E-L*(U*.5-1),w+B-5,P-1,2,2.5,2.3,L>0?_:v)},1.22);const M=t[m].m;M.farAt=4,M.far=i.model().box(0,1.12,0,.49,2.24,.44,"#754d3a").box(-.2,2.66,0,2.96,1.47,2.52,p).box(-1.19,2.98,-.2,1.29,1.11,1.53,_).box(1.1,3.01,-.06,1.42,1.45,1.72,_).box(-.12,3.3,-.88,1.52,1.38,1.4,_).box(-.24,3.31,.91,1.98,1.52,1.47,_).box(-.11,4.12,-.09,2.24,1.02,1.91,v).box(-.37,4.73,-.18,1.04,.42,1.11,b),M.far.farAt=10,M.far.far=i.model().box(0,1.45,0,.52,2.9,.49,"#754d3a").box(0,2.98,0,3.25,1.78,2.82,p).box(-.27,4.21,-.16,2.35,1.33,2.12,v)}return t}const T_=Math.PI*2,_i=-8,A_="#94cd66";function ba(i,t,e=!1){const n=i.model(),s=e?35:15,o=e?27:11,r=1.4,a=1.08,c=r/s,l=a/o;for(let f=0;f<s;f++)for(let h=0;h<o;h++){const u=c*(f+.5)-r/2,d=l*(h+.5)-a/2,m=(f&1)+(h&1);if(n.box(u,-5e-4,d,c,.003,l,t[m]),e){const g=["#ffe8ca","#ffc5b4","#ff8a80"][m];n.box(u-.014,.0011,d,.0016,2e-4,l,g),n.box(u+.0027,.0011,d-.014,c-.0054,2e-4,.0016,g)}}for(const f of[-1,1])if(n.box(0,0,f*.55,1.44,.003,.02,t[2]),n.box(f*.71,0,0,.02,.003,1.08,t[2]),e){for(let h=-17;h<=17;h++)n.box(h*.04,.0015,f*.55,.023,4e-4,.0025,t[0]);for(let h=-21;h<=21;h++)n.box(f*.736,0,h*.026,h%2?.033:.043,.003,.015,t[h%2?0:1])}if(e)n.farAt=.58,n.far=ba(i,t);else{n.farAt=1.7,n.far=i.model().box(0,-.001,0,1.44,.006,1.12,t[1]);for(let f=-3;f<=3;f++)for(let h=-2;h<=2;h++)n.far.box(f*.2,.002,h*.215,.2,.001,.215,t[Math.abs(f%2)+Math.abs(h%2)])}return n}function R_(i){const t=i.random,e=()=>t()*T_,n=()=>t()<.5?-1:1,s=L=>L[Math.floor(t()*L.length)],o=(L,N)=>L+t()*(N-L),r={...E_(i),...V1(i)};i.setup({start:[0,_i],ground:A_,height:()=>.0012});function a(L,N,I,O=e(),W=1,Y={}){const{m:et,size:z,name:q,gain:rt}=r[L];L.startsWith("person")&&(Y.react="person"),(L==="corgi"||L==="pup"||L==="lab")&&(Y.react="dog");const j=z*W,J=Math.max(0,1-j/.085);return i.add(et,{x:N,z:I,ry:O,scale:W,name:q,gain:rt*(1+J*.84),size:j,onGround:!0,radius:j*(.2+.17*J),max:Math.max(.36,j*18),min:j>1?j*.097:0,...Y})}const c=["#fff2d7","#ffb2a2","#f36365"],l=i.add(ba(i,c,!0),{x:0,z:_i,size:1.01,name:"Picnic Blanket",terrain:"cloth",children:[],gain:1.4}),f=[[0,0,.033]],h=(L,N,I)=>f.some(([O,W,Y])=>(O-L)**2+(W-N)**2<(Y+I)**2);function u(L,N,I,O=e(),W=1,Y=.0014,et={}){const z=a(L,N,_i+I,O,W,{y:Y,...et});return f.push([N,I,r[L].width*.52*W]),l.children.push(z),z}u("watermelon",-.155,-.114,.56),u("strawberry",-.047,-.108,2.32),u("cookie",.081,-.114,-.32),u("orange",.177,-.09,.36);const d=u("plate",-.195,.03,.15);d.children=[u("sandwich",-.197,.028,-.09,1,.015)],u("donut",.162,.039,-.31),u("croissant",-.085,.146,-.43),u("orange",.032,.154,.5),u("strawberry",.065,.076,-.89),u("cherry",-.086,-.02,.78),u("crust",-.091,.009,.42),u("cherry",-.058,.06,-.52,.9),u("cracker",-.05,.011,.21),u("cheese",.002,-.055,-.52),u("blueberry",.052,-.022,.34,1.18),u("blueberry",.079,-.015),u("blueberry",.081,-.044),u("cracker",.089,.015,-.27,.82),u("blueberry",-.009,.056,.21),u("lime",.034,.027,.8),u("crust",-.029,-.026,-.57),u("crumb",-.042,-.044),u("crumb",-.021,-.042),u("purple",.023,-.097,-.65),u("aqua",-.042,.089,.54),u("red",.02,.081,-.38),u("mallow",.111,.112),u("ladybug",-.092,.094,-1.2,.86,.0014,{update(L,N){L.ry=-1.2+N,L.x=-.092-.012*Math.cos(L.ry),L.z=_i+.094+.009*Math.sin(L.ry)}}),u("basket",-.46,-.372,.07),u("book",.452,-.37,.31,1.32),u("camera",.493,-.087,-.23,1.12),u("radio",-.496,.287,.2),u("hat",.496,.304,-.11),u("novel",-.161,.384,-.15),u("apple",-.045,-.226,.14,1.23),u("mug",.109,-.27,.1),u("soda",.266,.011,.21),u("juice",-.334,.079,-.39),u("fork",-.307,-.074,.11),u("fork",.209,.199,-.35),u("mug",.085,.36,-.32,1.22),u("sandwich",.277,-.193,.36),u("soda",.291,-.432,-.18,1.14),u("cookie",-.236,.207,.06,1.2),u("watermelon",-.529,.042,-.21,1.35);const m=["crumb","crust","crust","red","lime","purple","aqua","blueberry"],g=["cherry","cracker","cheese","strawberry","blueberry","mallow"],x=["donut","sandwich","cookie","croissant","juice","apple","watermelon","orange","mug","soda"];for(const[L,N,I,O]of[[80,x,.86,1.45],[125,g,.9,1.25],[200,m,.63,1.2]])for(let W=0;W<L;W++){const Y=s(N),et=o(I,O),z=r[Y].width*et*.58,q=(1.35-2*z)*(t()-.5),rt=(.98-2*z)*(t()-.5);Math.hypot(q,rt)<.152||h(q,rt,z)||u(Y,q,rt,e(),et)}for(let L=0;L<18;L++)u("ant",0,0,0,.82,.0015,{update(N,I){const O=I*.37+L*.154;N.x=.022+.302*Math.cos(O),N.z=_i+.22*Math.sin(O)+.044*Math.cos(O*3),N.ry=Math.atan2(-.302*Math.sin(O),.22*Math.cos(O)-.132*Math.sin(O*3))+Math.PI}});const p=[];function _(L,N,I,O,W=1){const Y=r[L].width*W*.5;return p.push([N,I,Y]),a(L,N,I,O,W)}for(const[L,N,I,O,W]of[["cooler",.865,-.63,-.43],["pack",-.855,.61,.67],["basket",1.225,.315,-.47,.92],["radio",.377,-.854,-.23,1.2],["ball",.29,.774,.34],["frisbee",-.267,.721,-.37],["ball",-.933,-.3,-.08,1.07],["bone",-1.11,.09,-.25],["pack",-.455,-.905,.2,.85],["hat",.87,.848,.29,1.12],["novel",.99,-.178,.4],["camera",-.083,-.78,-.06],["tennis",.8,.167,-.88,1.06],["cooler",-.627,1.212,.14,1.1],["basket",-1.54,-.4,.55]])_(L,N,I+_i,O,W);const v=Math.atan2(28,37),b=Math.cos(v),y=Math.sin(v),M=(L,N)=>Math.abs(Math.abs(L*y)-Math.abs(N*b)),T=(L,N,I)=>(Math.abs(L)>.754+I||Math.abs(N-_i)>.564+I)&&M(L,N)>1.82+I&&!p.some(([O,W,Y])=>(O-L)**2+(W-N)**2<(Y+I)**2);for(const L of[-1,1]){const N=v*L,I=y*L,O=(et,z)=>[et*b+z*I,z*b-et*I],W=L>0?.002:0,Y=Array.from({length:24},()=>{const et=i.model().box(0,-.025,0,3.8333333333333335,.05,3.6,"#efcd96");for(const z of[-1,1])et.box(0,-.019,z*1.72,92/24,.045,.16,"#dfb17a");return et});for(const et of[-1,1])for(let z=-4;z<=4;z++){if(!z)continue;const q=z*9.3+et*2.2,rt=et===1?N+Math.PI:N;_("bench",...O(q,et*2.26),rt),_("bin",...O(q-1.72,et*2.32),rt),_("lamp",...O(q+2.22,et*2.36),rt),_(s(["roses","bush"]),...O(q+3.3,et*2.42),rt,1.28),_(s(["roses","bush"]),...O(q+4.37,et*2.42),rt,1.28)}for(let et=0;et<135;et++){const z=o(-45.5,45.5),q=o(-1.45,1.45),[rt,j]=O(z,q),J=Math.floor((z+46)*24/92),ft=z+46-(J+.5)*92/24;Y[J].box(ft,0,q,o(.17,.5),.002,.11,s(["#ffe1ad","#dfb783"])),et%4===0&&a(s(["stone","tennis","leaf","leaf"]),rt,j,e(),o(1.2,2.2),{y:W})}for(const[et,z]of Y.entries()){const[q,rt]=O((et-11.5)*92/24,0);i.add(z,{x:q,z:rt,y:W,ry:N,size:3.12,name:"Garden Path",terrain:"sand",gain:.32})}for(let et=0;et<26;et++){const z=n(),q=o(.18,1.28)*z,rt=t()*86,j=o(.91,1.73),J=et%3===0;a(J?s(["corgi","pup","lab"]):"person"+et%5,0,0,N+z*Math.PI/2,J?o(.85,1.25):o(.84,1.05),{update(ft,gt){const _t=z*((rt+gt*j)%86-43);ft.x=b*_t+I*q,ft.z=b*q-I*_t,ft.y=.002+.04*Math.abs(Math.sin(gt*(J?8:5)+et)),ft.ry=N+z*Math.PI/2+Math.sin(6*gt+et)*.085}})}}const A=[ba(i,["#fffbde","#a5d9dc","#3a9bb7"]),ba(i,["#fff7ca","#ffcf77","#f07a3e"]),ba(i,c)];function S(L,N,I){const O=o(-.52,.52),W=Math.cos(O),Y=Math.sin(O),et=i.add(A[I%3],{x:L,z:N,ry:O,name:"Picnic Blanket",terrain:"cloth",size:1.01,gain:1.32,min:.12,children:[]});p.push([L,N,1]);function z(q,rt,j,J){et.children.push(a(q,L+rt*W+j*Y,N+j*W-rt*Y,O+o(-.25,.25),J,{y:.002,min:.12}))}z(s(["basket","cooler"]),-.402,-.23,.96),z(s(["book","hat","radio"]),.434,.304,1.12),z(s(["ball","camera","pack"]),-.47,.253,1),z(s(["book","hat","basket"]),.42,-.246,1.04);for(let q=0;q<6;q++)z(s(x),q%2?.07:-.105,Math.floor(q/2)*.284-.282,o(1.03,1.42));if(I%3===0){const q=L+Y*-1.25,rt=N+W*-1.25;T(q,rt,.22)&&_("parasol",q,rt,O,1)}else a("person"+I%5,L+.87*W,N-.87*Y,O-1.33,.94)}S(2.72,-9.2,0),S(-3.5,-8.67,2),S(1.27,-12.26,1);for(let L=0;L<180;L++){const N=o(-33,33),I=o(-25,25);if(T(N,I,1.4))if(L%7===0)S(N,I,L);else if(L%6===0)_("table",N,I,o(-.56,.56));else{const O=s(["oak","cypress","cypress","blossom","oak"]),W=o(.74,1.23);_(O,N,I,e(),W);for(let Y=0;Y<3;Y++){const et=e(),z=N+Math.sin(et)*1.73,q=I+Math.cos(et)*1.73;M(z,q)>2.21&&a(s(["bush","roses"]),z,q,e(),o(.78,1.45))}}}const E=r.pigeon.m,w=Array.from({length:10},(L,N)=>{const I=i.model();for(const W of E.parts)I.box(W.x,W.y,W.z,W.a,W.b,W.c,W.color);const O=-.28+N*.16;for(const W of[-1,1])for(let Y=0;Y<6;Y++){const et=.021+Y*.033,z=Y>=3,q=W*(.055+Math.cos(O)*et),rt=.093+Math.sin(O)*et,j=z?Y===5?"#43526b":"#596580":Y===2?"#8591a3":"#a9b9c9";I.box(q,rt,-.007-Y*Y*.002,.038,.036,.158-Y*.013,j),z&&I.box(q,rt+.002,.04-Y*Y*.002,.034,.026,.024,"#c3ccd2")}return I});function P(L,N,I,O,W,Y){const et=e(),z=n(),q=a(L,N,I,0,Y,{update(rt,j){const J=et+j*W*z;rt.x=N+Math.cos(J)*O,rt.z=I+Math.sin(2*J)*O*.58,rt.ry=Math.atan2(-z*Math.sin(J),1.16*z*Math.cos(2*J)),rt.y=.027*Y*Math.abs(Math.sin(8*j+et))}});L==="pigeon"&&(q.react="pigeon",q.wings=w)}P("corgi",1.78,-7.55,.69,.82,.94),P("pup",-.34,-10.27,.84,.67,.79),P("lab",-2.14,-7.2,.88,.62,1.12);for(let L=0;L<44;L++){const N=o(-30,30),I=o(-22,22);M(N,I)<2.9||Math.hypot(N,I-_i)<2.7||(P(s(["lab","corgi","pup"]),N,I,o(1.2,2.9),o(.41,.73),o(.82,1.34)),L%2===0&&P("person"+L%5,N,I,2.2,.29,.96),a(s(["frisbee","ball","tennis","bone"]),N+.61,I-.3))}for(let L=0;L<20;L++){const N=L===0?1.27:o(-23,23),I=L===0?-9.7:o(-20,20);for(let O=0;O<4;O++)P("pigeon",N+.63*(O%2),I+.6*Math.floor(O/2),o(.2,.51),o(.51,1.26),o(.84,1.16))}const U=["daisy","poppy","aster","daisy"],B=["tennis","grass","leaf","grass","stone","ladybug",...U],H=["frisbee","stone","ball","tennis","bone","book","hat","pack"];for(let L=0;L<2150;L++){const N=e(),I=.62+6.9*t()**1.55,O=I*Math.cos(N),W=_i+I*Math.sin(N),Y=I>1.32&&t()<.23?s(H):s(B),et=o(.76,1.4+I*.06);T(O,W,r[Y].width*et*.43)&&_(Y,O,W,e(),et)}for(let L=0;L<800;L++){const N=e(),I=o(.56,1.49),O=I*Math.cos(N),W=_i+I*Math.sin(N),Y=s(["grass","grass","leaf","daisy","poppy","ladybug"]),et=o(.56,.91);T(O,W,r[Y].width*et*.53)&&_(Y,O,W,e(),et)}for(let L=0;L<1750;L++){const N=o(-37,37),I=o(-28,28);if(M(N,I)<1.85||Math.hypot(N,I-_i)<3.8)continue;if(L%7===0)T(N,I,.42)&&_(s(["bush","roses"]),N,I,e(),o(.72,1.68));else{const W=L%5?s([...U,"grass","grass","leaf"]):s(H),Y=L%5?o(1.65,3.12):o(.85,1.38);a(W,N,I,e(),Y,{min:.21}),L%5&&L%2&&(a("grass",N-.16,I-.25,e(),Y*.93,{min:.21}),a(W,N+.22,I-.12,e(),Y*.69,{min:.21}))}}for(let L=0;L<960;L++){const N=o(-36,36),I=o(-27,27);if(M(N,I)<2.7)continue;const O=o(.48,2.2),W=o(.2,.95),Y=i.model().box(0,-.006,0,O,.012,W,s(["#9ad16b","#8cc659","#8bc960","#a2d76d"]));i.add(Y,{x:N,z:I,y:-t()*6e-4,size:Math.max(O,W)*.86,name:"Lawn",terrain:"grass",min:.18,gain:.13})}}const Ce="#fff2d4",en="#f2f6ec",fo="#ecac4e",Ss="#345578",Li="#35445c",f0="#439d98",G1="#e16546",bu="#c35b46",C_="#be3422",h0="#b6c9cd",bn=[-1,1];function kh(i,t){const e=i.model(),n=t?"#ff4a25":"#b7cdd5",s=t?"#ff7434":"#eeefe4",o=t?"#c13123":"#6e8ca5";e.box(0,49,0,57,11,1040,o).box(0,55,0,53,5,1043,Li),e.box(0,57.6,0,1.8,.95,1040,fo);for(const a of bn){e.box(28*a,57,0,4.6,8.1,1042,n),e.box(27.8*a,44,0,3.19,4.2,1042,n);for(let c=-25;c<=25;c++)e.box(a*29,49,c*20,2.35,8.4,5,s);for(const c of bn)e.box(24*a,26,c*449,9,52,18,n),e.box(24*a,26,c*364,9,52,18,n),e.box(25*a,175,c*244,4.5,47,6,n),e.box(25*a,206,c*244,7.38,8.5,9.7,s)}for(const a of bn){const c=244*a;e.box(0,5,c,91,14,64,"#c5ae94").box(0,15,c,78,13,54,"#edccab"),e.box(0,32,c,71,26,25,o);for(const l of bn)e.box(30*l,106,c,16,170,23,n),e.box(30*l,119,c,12,165,19,n),e.box(30*l,108,c+11.9,6,158,2.3,s),e.box(30*l,106,c-11.73,5,150,2.3,s),e.box(30*l,204,c,12,6.8,19,o),e.box(30*l,210,c,8,7.8,12,n);for(let l=0;l<4;++l)e.box(0,89+l*33,c,52,10,14,o),e.box(0,91+l*33,c,52,6.2,17,n),e.box(0,95+l*33,c,52,2,15,s)}function r(a){const c=Math.abs(a)/244;return c<=1?76+122*c*c:64+134*Math.pow(Math.max(0,2-c),2)}for(let a=-60;a<=60;++a){const c=a*8,l=r(c),f=Math.abs(r(c+4)-r(c-4))+5.4;for(const h of bn)e.box(h*28,l,c,6.8,f,8.38,n),a%3===0&&e.box(h*28,(l+57)/2,c,2.8,l-57,2.88,o)}return e}function w_(i){const t=i.model();t.box(0,44,0,47,10,1365,h0).box(0,50,0,43,4,1366,Li);for(let e=-5;e<=6;e++)t.box(0,20,e*108,28,40,17,"#acafaa");t.box(0,88,-285,18,176,19,en);for(let e=0;e<72;e++){const n=56+117*Math.pow(Math.abs(e-36)/36,2);t.box(0,n,-645+e*10,6.4,10.7,10.4,en),e%4===0&&t.box(0,(n+51)/2,-645+e*10,2.7,n-51,3.8,h0)}return t}function P_(i,t,e,n,s){const o=i.model(),r=t*.91;o.box(0,e/2,0,r,e,r,n),o.box(0,4,0,t,8,t,Ss),o.box(0,e,0,t,3.3,t,s),o.box(0,e+2,0,r*.92,1.58,r*.92,Li),o.box(-r*.16,e+4,r*.16,r*.47,5,r*.32,s);const a=Math.floor(e/6);for(let c=1;c<a;c++)o.box(0,e*c/a,0,r+.87,c%4===0?2.44:1.26,r+.87,s);for(const c of bn)o.box(c*r*.4,e/2,0,1.5,e,t*.98,s),o.box(0,e/2,c*r*.4,t*.98,e,1.5,s);o.far=i.model().box(0,e/2,0,r,e,r,n).box(0,e,0,t,4,t,s).box(-r*.16,e+4,r*.16,r*.5,6,r*.4,Li);for(let c=1;c<5;++c)o.far.box(0,e*c/5,0,r+1.38,2.61,r+1.38,s);return o.farAt=355,o}function D_(i){const t=i.model();t.box(0,8,0,58,16,58,Li);for(let e=0;e<32;e++){const n=58-e*1.72;t.box(0,18+6*e,0,n,6.12,n,Ce),e<24&&t.box(0,18+6*e,0,n+.1,1.87,n+.1,"#a89c88")}for(const e of bn)t.box(e*15.8,95,0,10,96,13,en);return t.box(0,216,0,3.2,24,3.2,en),t}function u0(i,t){const e=i.model(),n=t?"#aa693e":"#657e81";if(!t){e.box(0,15,0,73,30,33,"#cdbdaa").box(0,30,0,75,3.25,34,Ce),e.box(0,32,0,68,2.5,31,n),e.box(0,18,0,36,37,42,Ce).box(0,38,0,38,2.3,44,"#dbcead");for(let r=-3;r<=3;r++)e.box(r*4.4,19,21.4,2.2,29,1.63,en)}const s=t?0:39,o=t?40:27;for(let r=0;r<12;++r){const a=r*Math.PI/6,c=Math.sin(a)*o*.43,l=Math.cos(a)*o*.43;e.box(c,s+12,l,4,24,4,t?"#ebab72":Ce)}e.box(0,s+24,0,o*1.05,5.7,o*1.05,t?"#f8cf91":Ce);for(let r=0;r<7;r++){const a=o*Math.sqrt(1-(r/7)**2);e.box(0,s+28+r*2.44,0,a,2.46,a*.74,n),e.box(0,s+28+r*2.44,0,a*.74,2.46,a,n)}return e.box(0,s+45,0,8,6,8,t?"#c1834e":Ce),t||e.box(0,s+51,0,4.63,7.71,4.63,fo).box(0,s+58,0,1,7,1,fo),e}function I_(i){const t=i.model();t.box(0,6,0,29,12,29,Ce),t.box(0,33,0,16,64,16,"#e0d5ba");for(const e of bn)t.box(0,34,8*e,9,66,3,Ce),t.box(8*e,34,0,3,66,9,Ce);t.box(0,65,0,22,4,22,Ce).box(0,71,0,20,10,20,Ss).box(0,77,0,22,4,22,Ce).box(0,82,0,17,6,17,Ce);for(const e of bn)for(const n of bn)t.box(n*9,70,e*9,4,12,4,Ce);return t}function L_(i){const t=i.model();t.box(0,4,0,68,8,139,"#9f897b").box(0,15,0,41,18,131,Ce).box(0,25,0,44,5.77,132,zc).box(0,28,0,30,3.52,128,zc).box(0,40,0,21,72,21,Ce).box(0,77,0,26,5.21,26,Ce).box(0,81,0,22,4,22,zc).box(0,89,0,10,15,10,Ce).box(0,96,0,12.47,3.5,12.47,zc).box(0,101,0,2,9,2,fo);for(const e of bn){t.box(0,63,e*10.6,14,14,2,Ss).box(0,63,e*11.67,11,11,1.4,en).box(0,65,e*12.66,.85,5,1,Ss).box(1.55,62,e*12.62,4,.86,1,Ss);for(let n=-6;n<=6;n++)t.box(e*20.6,13,n*10,1.11,10,6.79,Ss)}return t}const zc="#5a7b8f";function U_(i){const t=i.model();for(let e=0;e<3;e++){const n=e*Math.PI*2/3;for(let s=0;s<22;s++){const o=s<8?36-s*3.5:s<14?9+(s-8)*3.27:27;t.box(Math.sin(n)*o,5.5+s*10,Math.cos(n)*o,s<14?5.24:3.24,10.8,s<14?5.24:3.24,Math.floor(s/2)%2?en:"#f33d2a")}}for(const e of[2,7,11,13]){const n=e===7?29:56;t.box(0,10*e,0,n,4,6,C_).box(0,10*e,0,6,4,n,en)}return t}function z_(i){const t=i.model().box(0,1,0,78,2,59,"#659954");for(let e=0;e<9;++e){const n=e%2===0?1:-1;t.box(0,2+e*.55,(e-4)*5.45,45,1.81,9.32,"#d88662",n*.25).box(n*24,2.26+e*.55,(e-4)*5.45,8.74,2.3,6.74,"#d88662").box(n*30,4+e*.55,(e-4)*5.45,5.7,5.2,6.25,"#386944").box(-n*28,3+e*.55,(e-4)*5.45,4.23,4.1,5.3,"#e47b96")}return t}function F_(i){const t=i.model();t.box(0,4,0,153,8,124,bu).box(0,8.3,0,130,1.2,104,"#70ba6e"),t.box(0,9,13,55,1.2,55,"#e09c65",Math.PI*.25).box(0,9.6,13,29,1.2,29,"#8cc362",Math.PI*.25);for(let e=0;e<4;e++)for(const n of bn)t.box(n*(54+e*5),10+e*4,0,12,5.4,113,"#487474"),t.box(0,11+e*4,44+e*5,141,6,8,"#519892"),t.box(66*n,26,30,3,47,3,Ss).box(66*n,50,30,15,6,3,en);return t.box(-20,27,-55,57,38,4,Li).box(-20,29,-52,50,25,3,"#3675a1"),t.box(-20,48,-55,46,5,4,G1),t}function N_(i){const t=i.model();t.box(0,5,0,195,12,91,"#bdb39b").box(-14,14,-7,160,13,90,"#dbcbab").box(-8,22,-5,143,6,83,"#9aaf6d").box(-11,37,0,100,24,49,Ce).box(-11,49,0,103,4,51,"#887862").box(-11,53,0,84,5,12,Ce);for(let e=0;e<8;++e)t.box(-48+e*10,37,24.7,4,16,1,Ss);return t.box(49,45,19,10,48,10,en).box(49,67,19,15,4,15,Li).box(49,71,19,10,7,10,fo).box(49,76,19,13,4,13,Li),t.box(62,20,-23,26,23,24,Ce).box(62,33,-23,28,3,25,bu),t}function O_(i){const t=i.model();t.box(0,8,0,76,17,27,en).box(0,11,0,78,9,29,"#b9dfe3").box(0,18,0,68,4,28,en).box(0,21,0,21,36,21,en).box(0,32,0,24,11,23,"#b3dce7").box(0,40,0,19,8,19,en).box(0,46,0,11,7,11,en).box(0,51,0,2,6,2,fo);for(let e=-7;e<=7;e++)t.box(e*5,12,0,1.28,16,31,en);return t}function B_(i){const t=i.model().box(0,13,0,15,26,15,"#ad7452").box(0,25,0,13,17,13,"#cc9671").box(0,35,0,16,6,16,Li),e=i.model().box(0,0,0,5,5,4,fo);for(const n of bn)e.box(n*11,0,0,22,2,2,Li).box(n*14,n*2.4,0,18,4,1.8,Ce),e.box(0,n*11,0,2,22,2,Li).box(-n*2.4,n*14,0,4,18,1.8,Ce);return[t,e]}function k_(i){const t=i.model();for(let e=0;e<4;e++){const n=34-5*e,s=8+13*e;t.box(0,s,0,n,16,n,bu).box(0,s+1,0,n+.45,7,n+.45,Ss),t.box(0,s+6,0,n+13,4,n+13,f0).box(0,s+9,0,n+6,4,n+6,"#337373");for(const o of bn)for(const r of bn)t.box(o*(n/2-1),s,r*(n/2-1),3,14,3,G1),t.box(o*(n/2+4),s+9,r*(n/2+4),4.8,4.6,4.8,f0)}return t.box(0,61,0,4,18,4,fo),t}const cn=[-1,1],Is=15196107,ho=12043461,nn=15855587,Ci=4345946,Ni=3162707,gl=6720922,W1=9745855,Fc=9922889,H_=4485983,_l=7575392,Mu=11644323,V_={A:[2,5,7,5,5],B:[6,5,6,5,6],E:[7,4,6,4,7],H:[5,5,7,5,5],I:[7,2,2,2,7],K:[5,5,6,5,5],L:[4,4,4,4,7],M:[5,7,7,5,5],N:[5,7,7,7,5],O:[7,5,5,5,7],R:[6,5,6,5,5],T:[7,2,2,2,2],U:[5,5,5,5,7],"+":[0,2,7,2,0],8:[7,5,7,5,7],5:[7,4,7,1,7],0:[7,5,5,5,7]};function vl(i,t,e,n,s,o,r){for(let a=0;a<t.length;a++){const c=V_[t[a]];if(c)for(let l=0;l<5;l++)for(let f=0;f<3;f++)c[l]&4>>f&&i.box(e+((a-(t.length-1)/2)*4+f-1)*o,n+(2-l)*o,s,o,o,.84*o,r)}}function os(i,t,e,n,s){i.box(t,e+s*.57,n,s*.31,s*1.14,s*.31,8150081).box(t,e+s*1.26,n,s*1.63,s*1.21,s*1.53,H_),i.box(t-s*.17,e+s*1.91,n+.2*s,s*1.18,s*.59,s*1.01,_l)}function uo(i,t,e,n,s){for(let o=0;o<s;o++){const r=t+4*o;i.box(r,e+.75,n,3.4,1.5,4.2,ho).box(r,e+1.6,n,2.31,.41,2.42,Ci)}}function bl(i,t,e,n,s,o,r){for(const a of cn)i.box(t,e,n+a*o*.5,s+1,1.62,1.1,r).box(t+a*s*.5,e,n,1.1,1.62,o,r)}function G_(i,t){const e=t?31:9,n=248/e;for(let s=0;s<e;s++){const o=s/(e-1),r=(s+.5)*n,a=57-19*o**2.67,c=o>.899?13098208:o>.71?8628920:o>.41?7050664:5341078,l=o>.899?14870757:o>.71?10271942:7511213;if(i.box(0,r,0,a,n,a*.59,c).box(0,r,0,a*.59,n,a,l).box(0,r,0,a*.889,n,a*.889,c),!t)continue;const f=a+1.1,h=r+n*.29,u=o>.899?nn:11452871;if(i.box(0,h,0,f,1.63,f*.6,u).box(0,h,0,f*.6,1.63,f,u).box(0,h,0,f*.89,1.63,f*.89,u),o<.899)for(const d of cn)i.box(d*a*.29,r,0,1.75,n,a+.4,9745339).box(0,r,d*a*.29,a+.5,n,1.75,7047580)}if(i.box(0,249,0,31,3,31,9086642).box(0,251,0,22,2,22,11189443).box(0,5,0,56,10,48,Ni).box(0,9,26,36,2.5,7,Is),t)for(const s of cn)for(let o=-2;o<=2;o++)i.box(s*28,6.1,o*9,1.7,12.2,1.8,ho)}function W_(i,t){if(i.box(0,7,0,70,14,31,Ci).box(0,11,0,72,9,35,ho).box(0,16,0,74,3,39,nn).box(0,17.7,0,72,.9,37,_l).box(2,18.3,0,25,.8,12,10073961).box(-27,19,0,12,1.8,12,Is),!!t){for(const e of cn){for(let n=0;n<18;n++){const s=(n-8.5)*4;i.box(s,8.5,17.4*e,1.45,7,1.7,nn).box(s+1.3,12,18.4*e,1.99,5,1.64,nn);const o=e*(9+1.55*Math.sin(n*.94));i.box(s,18.42,o,4.1,.76,3.44,15390390),n%3!==1&&os(i,s,18,o+e*5,1.7+n%5*.41)}for(let n=0;n<3;n++)i.box(-26+n,19+n*.83,e*(6.1-n),12-n*2,1,1.76,11961177)}i.box(29,18.32,0,7,.73,16,Is).box(28,19,0,5,1.41,12,gl)}}function X_(i,t){if(i.box(-10,20,-7,47,40,34,5066836).box(17,19,1,27,38,49,6521227).box(-9,21,11,30,35,11,gl).box(1,41,-2,64,2.3,43,8620167).box(6,43,-6,23,4,13,Mu).box(-22,.6,19,26,1.18,15,10263441),!!t){for(let n=0;n<10;n++){const s=2.6+3.78*n;i.box(-10,s,-7,47.7,2.54,34.8,n%3?5336960:7706020).box(17,s,1,27.6,2.61,49.7,n<5?4613496:6720666).box(-9,s+1.1,16.6,30,1.04,1.27,ho)}for(let n=0;n<7;n++)i.box(-34,20,n*5-22,1.23,40,1.59,5066836).box(-22+n*4.41,21,16.97,1.12,36,1.45,ho);for(let n=0;n<5;n++)i.box(6+n*5.68,19,25.91,1.92,38,2.1,5066836);i.box(-9,8,18,30,1.23,5.6,13671025).box(-9,3.8,17.14,9,7,2.6,Ni).box(-27,2,22,7,2.1,7,5066836).box(-27,8,22,8,1.33,5,7838641);for(const n of cn)i.box(-27+n*3.41,5.5,22,1.29,6.4,5,9745611);for(const n of[-16,-6,1])os(i,n,1,24,3);uo(i,-24,42.2,-13,3)}}function q_(i,t){const e=[[0,5,58,43,0,0],[5,14,46,40,6,-1],[14,26,40,32,9,-5]];for(const[n,s,o,r,a,c]of e){const l=(s-n)*4;if(i.box(a,n*4+l*.5,c,o,l,r,5072500).box(a,s*4,c,o+.5,1.1,r+.5,8885659),!!t){for(let f=n;f<s;f++){const h=f*4+2,u=n===5?1.51:-1.51,d=f<2?3163476:f%3===0?7442849:6523030;i.box(a,h,c,o+1.15,3.72,r+1.15,d).box(a,h+u,c,o+2,.93,r+2,11322055)}for(const f of cn)for(let h=-3;h<=3;h++)i.box(a+o*.15*h,n*4+l*.5,c+f*(r*.5+.71),.88,l,.97,4478819)}}if(i.box(10,106,-7,31,4,20,8753819),!!t){uo(i,0,108,-6,6),i.box(-11,5,22,22,9,2,Ni).box(-11,10,23,24,1.41,4,Is).box(17,5.5,23,8,8,1.56,3305363).box(15,5.4,24.1,1.11,3.11,.89,nn).box(15,7.9,24.1,1.14,1.18,.89,nn).box(18,6.34,24.1,3.12,1.04,.89,nn);for(const n of cn)i.box(18+n,5.29,24.1,1.04,2.84,.89,nn);for(const n of[-17,-5,8,19])os(i,-34,0,n,3.11)}}function $_(i,t){if(i.box(-13,14,-1,37,28,45,10118738).box(15,13,-1,27,26,41,11631713).box(-13,49,-7,29,42,28,9202525).box(-13,71,-7,24,3,23,11703420).box(15,27,-1,28,2,42,9269345),!!t){for(let s=0;s<10;s++)i.box(-13,30.1+s*4,-7,29.5,2.85,28.5,s%3?6387848:8230043);for(const s of cn){for(let o=-2;o<=2;o++)i.box(-13+o*6,49,-7+s*14.39,1.64,42,1.33,12554865).box(-13+s*14.88,49,-7+o*5.9,1.38,42,1.52,12554865);for(let o=0;o<6;o++)i.box(-13,2.8+o*4.44,s*22.55-1,34,2.95,1.02,Ci);for(let o=-3;o<=3;o++)i.box(-13+5.15*o,14,s*22.84-1,1.77,28,1.33,10118738)}for(let s=0;s<6;s++)i.box(-31.62,2.8+s*4.44,-1,1.07,2.95,42,5726571);for(let s=-4;s<=4;s++)i.box(-31.92,14,-1+4.99*s,1.27,28,1.22,10118738);for(let s=-2;s<=2;s++){const o=15+s*5;for(const r of[-21.6,19.6]){i.box(o,11.2,r,3.55,20.55,1.14,Ni).box(o,21.85,r,2.1,2.17,1.14,Ni);for(const a of[4,8,12,16,20])i.box(o,a,r,3.6,1.33,1.54,10381134)}}i.box(16,29,-8,14,3,21,7693400).box(-12,73.6,-7,14,2.7,17,Mu),uo(i,11,30.5,-3,3);for(const s of[-26,-19,6,14,23])os(i,s,0,25,2.57)}}function Y_(i,t){if(i.box(0,10,0,69,20,45,14932936).box(0,20,0,70,1.6,46,13420475).box(0,21,0,43,2.21,19,gl).box(0,22.6,0,40,1.5,14,W1).box(0,23.7,0,39,1.01,6,ho).box(0,21.2,23,18,5.64,2.4,Ci),!!t){bl(i,0,21.17,0,69,45,nn);for(const n of cn){for(let s=0;s<4;s++){const o=2.7+s*4.86,r=s===0?4875633:s===3?9612977:6719127;i.box(0,o,n*22.46,66,3.71,.88,r).box(n*34.45,o,0,.88,3.71,42,r)}for(let s=-5;s<=5;s++)i.box(s*6,10,n*22.84,1.45,20,1.51,14932936).box(s*6+3,10,n*22.95,.39,20,.58,12894645);for(let s=-3;s<=3;s++)i.box(n*34.83,10,s*6,1.45,20,1.21,14932936);i.box(n*13.5,1.2,26,17,2,3.2,9932153);for(const s of[9,18])os(i,s*n,2.1,26,2.3)}for(let n=-5;n<=5;n++)i.box(3.8*n,23.15,0,.91,1.51,14.26,nn);i.box(0,3,23,11,6,1.82,Ni).box(0,6,25,13,1.35,5,Ci),vl(i,"888",0,21.65,24.97,1.12,nn),uo(i,-31,20.8,-16,3),uo(i,23,20.8,14,3)}}function j_(i,t){i.box(0,8,0,71,16,44,10511440).box(0,16,0,72,2,45,7947577).box(0,17,0,70,1.16,43,11839122);for(let s=-2;s<=2;s++)i.box(13*s,17.9,0,7,1.6,30,Ci).box(13*s,18.94,0,5,1.09,28,W1);if(t){bl(i,0,17,0,71,44,7947577);for(const s of cn){for(let o=0;o<3;o++){const r=2.7+5.1*o;i.box(0,r,s*22,67,3.83,1.04,Ni).box(s*35.5,r,0,1.1,3.83,40,Ni).box(0,r-1.71,s*22.49,68,.65,1.2,11895658)}for(let o=-6;o<=6;o++)i.box(o*5.24,8,s*22.44,2.36,16,1.52,o%3?10511440:9721667);for(let o=-4;o<=4;o++)i.box(s*35.83,8,o*4.85,1.21,16,1.9,10511440)}for(let s=-4;s<=4;s++)i.box(s*7.45,20,19,.83,6.5,.86,Ci);i.box(0,19,19,64,.82,1,Ci).box(0,24,19,64,.71,1,Ci).box(-17,3,22.72,11,5.67,1.41,7947577).box(-17,6.21,24,12,.99,5,Is),vl(i,"BAKER + HAMILTON",0,21.65,20.4,1.09,15130573);for(const s of[-29,-6,21,29])os(i,s,0,26,2.36)}}function K_(i,t){for(const[n,s,o,r]of[[-9,-15,43,11],[0,15,60,6]]){const a=r*4;if(i.box(n,a*.5,s,o,a,20,4744563).box(n,a+.62,s,o+1.1,1.4,21,12105901).box(n+3,a+2.25,s-2,o*.42,3.11,10,9673626).box(n-o*.5,a*.54,s,2.5,a*.9,20,Fc),!!t){for(let c=0;c<r;c++){const l=c*4+2,f=c===0?Ni:c%3===1?6523027:7511458;i.box(n,l,s,o+.82,3.21,20.87,f).box(n,l+1.63,s,o+1.28,.62,21.31,c%3?4547188:13014111)}for(let c=0;c<6;c++)i.box(n-o*.5+.1,a*.5,s-9+3.6*c,2.21,a,.82,9791814);for(const c of cn){const l=s+10.73*c;for(let f=0;f<=o/4;f++){const h=n-o*.5+f*4;i.box(h,a*.5,l,1.12,a,1.14,f%4===0?Fc:11641737)}i.box(n+5,a*.57,l,14,a*.65,1.66,3429467);for(let f=0;f<r-2;f++){const h=n+5+(f%4<2?1:-1)*2.83;i.box(h,5.83+f*4,l+.93*c,6.74,1.68,.92,f%2?13014111:11171926)}}bl(i,n,a+1,s,o,20,Is),uo(i,n+1,a+3.78,s-2,3);for(const c of cn)i.box(n+c*o*.32,a+1.45,s,6,1.39,14,_l)}}for(const[n,s]of[[-19,12],[4,20]])if(i.box(n,s,0,6,4.74,11,9549244).box(n,s-2.45,0,6.2,.82,11,Fc),t)for(let o=-4;o<=4;o+=2)i.box(n,s,o,6.43,5,.55,Ci);if(i.box(24,.25,-15,18,.51,20,9218928).box(17,.37,-15,3,.38,22,Is),t){for(const n of[-22,-13,-7])os(i,25,.5,n,3.1);i.box(-14,3,25,16,6,2.5,Ni).box(-14,6.3,26,18,1.59,4.6,Fc)}}function Z_(i,t){for(const[e,n,s,o]of[[-20,0,20,49],[2,-14,25,21],[22,-4,18,41]])if(i.box(e,12,n,s,24,o,12040109).box(e,24.63,n,s+1.22,1.35,o+1.17,Mu),!!t){for(let r=0;r<6;r++)i.box(e,2.31+r*3.92,n,s+.65,2.52,o+.69,r===0?Ci:r%2?gl:5469827);for(const r of cn)for(let a=-2;a<=2;a++)i.box(e+s*.5*r,12,n+a*o*.2,1.71,24,1.35,Is).box(e+a*s*.2,12,n+o*.5*r,1.51,24,1.52,11831403);bl(i,e,25,n,s,o,Is),i.box(e,26,n,s*.6,2.36,o*.56,8949648),uo(i,e-4,27.13,n,3)}if(i.box(2,.32,10,18,.63,17,_l),t){for(const e of[-4,6])for(const n of[4,16])os(i,e,.6,n,2.7);i.box(-20,5,24.7,16,9.6,1.52,Ni),vl(i,"550",-20,5.6,25.8,1.1,nn)}}function J_(i,t){for(const e of cn){const n=e*16,s=-6*e;if(i.box(0,6,n,61,12,19,4345948).box(s,27.5,n,40,32,17,6521492).box(s,44,n,41.5,1.5,18,nn).box(s,46,n,24,3.84,12,11186611).box(-s*3.95,12.53,n,11.45,1.31,16,8757859),!!t){for(let o=0;o<11;o++){const r=o*4+2,a=o>2;i.box(a?s:0,r,n,a?40.95:61.6,2.83,a?18.03:19.7,a?o%4===0?8233131:5271684:3161676)}for(const o of cn){for(let r=0;r<10;r++){const a=s-18+r*4;i.box(a,27.5,n+o*9.22,1.33,32.56,1.29,r%3?14475741:12043977)}for(let r=-2;r<=2;r++)i.box(s+o*20.43,27.89,n+r*3.75,1.79,32.31,1.03,nn);i.box(s,29.6,n+o*9.1,41,1.31,1.2,nn)}for(let o=-4;o<=4;o++)i.box(7.1*o,6,n,1.52,11.7,20.26,6974568);uo(i,s-8,48,n,5);for(const o of[-1,1])os(i,-s*3.95,13,n+o*4,1.95)}}if(t){i.box(-9,6,26,23,9,1.43,2107698),vl(i,"UBER",-9,6,27.27,1.3,nn);for(const e of[-32,31])os(i,e,0,1,2.77)}}function Q_(i,t){function e(n,s,o,r,a){i.box(0,n,0,s,r,o*.51,a).box(0,n,0,s*.91,r,o*.81,a).box(0,n,0,s*.69,r,o,a)}if(e(7,66,51,14,5466233),e(18,72,55,14,14211537),e(26,65,52,3,10002074),e(28,51,40,2,7896959),!!t){for(let n=0;n<4;n++)e(13.42+3.38*n,71.9+Math.sin(n)*1.79,55.8,2.07,15789794);for(const n of cn){for(let s=-5;s<=5;s++)i.box(s*4,6.15,n*25.78,1.3,12.3,1.91,ho);for(let s=-3;s<=3;s++)i.box(n*33.34,6.15,s*3.3,1.39,12.3,1.11,ho)}i.box(-32,13.24,0,5.92,12.1,23,2045262).box(-35,12.2,0,1.21,6.56,16,14265678).box(0,29.3,0,14,1.6,14,3365004).box(0,29.3,0,17,1.6,8,3365004).box(0,29.3,0,8,1.6,17,3365004).box(0,30.2,0,7,.55,7,11055535);for(let n=-2;n<=2;n++)i.box(n*8.62,29.29,13,5.96,.63,3.44,10922924)}}function tv(i,t){function e(n,s,o){const r=i.model();return n(r,!0),r.farAt=178,r.far=i.model(),n(r.far,!1),[r,s,o,!0]}return[[t(12,-5),e(G_,98,"Salesforce Tower")],[t(12,-4),e(W_,63,"Salesforce Park")],[t(11,-3),e(X_,53,"Anthropic")],[t(10,-2),e(q_,66,"LinkedIn")],[t(14,-3),e($_,58,"Google Hills Plaza")],[t(7,3),e(Y_,44,"Airbnb")],[t(8,4),e(j_,42,"Adobe")],[t(12,7),e(K_,59,"OpenAI")],[t(13,7),e(Z_,51,"OpenAI Waterfront")],[t(12,8),e(J_,64,"Uber")],[t(13,8),e(Q_,71,"Chase Center")]]}const ve=92,he=74,oi=-2.6,{abs:ol,round:Xo,floor:Yr,min:yu,max:Ml,PI:Un}=Math,$c=(i,t,e)=>yu(e,Ml(t,i)),In=[-1,1],ev="#60677a",nv="#d9c7b3",iv="#94cd66",Aa=["#309569","#348b62","#347655","#3c9162","#479759"],Za=["#77b866","#6fbb63","#88bb64","#7eb05c","#92c365"],Hh=["#994b43","#566278","#7e625f","#525475","#875e50","#486277"],Ha=["#ec654b","#62a3de","#ebefeb","#60c4ac","#f0bc4e","#bf3e41","#576382","#f28359"],X1=["#aa8274","#bc8d7d","#c8b9a3","#788597","#9c7966","#cbac97","#919795","#c2a49a"],Va=[[-15,-12],[-16,-10],[-16,-8],[-17,8],[-17,9],[-17,10],[-18,11],[-18,12],[-20,12],[-23,13],[-25,13],[-25,14],[-25,14],[-25,15],[-25,15],[-25,15],[-25,15],[-25,14],[-25,14],[-25,14],[-25,14],[-25,14],[-25,14],[-25,13],[-25,13],[-25,13],[-25,15],[-25,15],[-25,14],[-25,14],[-25,14],[-25,14],[-25,14],[-25,13],[-25,13],[-25,15],[-25,15],[-25,15],[-25,14],[-25,14],[-25,12],[-25,11],[-25,10],[-25,8],[-25,8],[-25,9],[-25,9],[-25,8],[-25,8],[-25,7],[-25,7],[-25,6]],dn=(i,t)=>t*100+i,q1=(i,t)=>i*ve*.94+t*he-545,Vh=(i,t)=>i>=0&&i<=14&&ol(q1(i,t))<80;function $1(i,t){const e=Va[t+17];return e&&i>=e[0]&&i<=e[1]}function Y1(i,t){function e(n,s,o,r,a){return a*Ml(0,1-((i-n)/o)**2-((t-s)/r)**2)**2}return Xo((e(-13,-10,6.4,5.7,86)+e(-20,-5,6.7,3.3,50)+e(-7,10,6,5,137)+e(-6,15,5.6,6,78)+e(6,-10,3.7,5,58)+e(9,-13,2,1.9,46)+e(3,17,6,4,55)+e(-4,-8,6,3,34)+e(-8,24,12,9,85)+e(8.8,12.5,2.7,3.4,45))/5)*5}function sv(i,t){return i<=-7&&t>=2&&t<=6?"Golden Gate Park":i<=-8&&t<=-7||i<=-11&&t<=-5&&i>=-15?"Presidio":i<=-20&&t<=-4?"Lands End":(i+7)**2+(t-10)**2<11?"Twin Peaks":(i+19)**2+(t-24)**2*1.5<19?"Lake Merced":(i+11)**2+(t-13)**2<6?"Mount Davidson":(i-10)**2+(t-18)**2<7?"Candlestick Point":null}function ov(i,t){return i<=-15&&t>=18?"Lakeshore":i<=-6&&t<=-5?"Presidio":i<=-7&&t<2?"Richmond District":i<=-7&&t<7?"Golden Gate Park":i<=-10?"Sunset District":t>=23?i<0?"Outer Mission":"Visitacion Valley":i>=8&&t>=13?"Bayview":i<=-4&&t>=11?"West Portal":i>=9&&t>=6?"Potrero Hill":t>=10?i<=0?"Noe Valley":"Mission District":t>=6&&i>=0?i<4?"Castro District":"Mission Dolores":i>=8&&t>=1?"Mission Bay":t<=-11&&i<3?"Marina District":t<=-11?i<7?"Russian Hill":"North Beach":t<=-5&&i<3?"Pacific Heights":t<=-6&&i<8?"Nob Hill":t<=-8&&i<11?"Chinatown":i>=9&&t<=-5?"Financial District":i>=7?"SoMa":i<=-1&&t>1?"Haight-Ashbury":t<=-2&&i<=4?"Western Addition":i>=4?"Civic Center":"Hayes Valley"}function rv(i,t){return{ladies:Bh.map((e,n)=>__(i,e,t(Hh),t(Hh),n%3===0?3:2)),flats:Bh.map((e,n)=>v_(i,e,t(Ha),3+n%5)),cypress:[Ar(i,"#429957","#7ac154","#387445"),Ar(i,"#438f65","#5ab86f","#1f654c"),Ar(i,"#6fad4b","#91cf56","#397748"),Ar(i,"#ad83cd","#d8a7e3","#8462a5"),Ar(i,"#438e5f","#61ad5e","#327154")],car:Ha.map(e=>Rf(i,e)),van:[Rf(i,"#f3eee5",!0),Rf(i,"#69b596",!0)],trolley:M_(i),empty:i.model(),...b_(i)}}function av(i){const t=i.model();for(const e of In){for(let n=-4;n<=4;n++)t.box(8*n,-.064,e*36.81,4,.07,.25,"#f9cb67");for(let n=-3;n<=3;n++)t.box(e*45.81,-.064,8*n,.25,.07,4,"#f9cb67");for(let n=0;n<7;n++)t.box(e*35,-.11,31.9+n*1.67,2.19,.13,.84,"#e5e1cd"),t.box(40.79+n*1.67,-.11,e*26,.84,.13,2.19,"#e5e1cd")}return t}function cv(i,t,e){i.box(0,-.057,0,74,.11,56,iv);for(const n of In){for(const s of In)t(e.cypress[s===n?3:1],s*18,n*22,5.9,s===n?"Jacaranda":"Cypress",1.1),t(e.cypress[s===n?0:2],s*29,n*14,6.5,"Monterey Cypress",1.28),t(e.cypress[4],s*32,n*5,6.72,"Monterey Cypress",1.52),t(e.cypress[4],s*7,n*24,7.7,"Monterey Cypress",1.56);t(e.cart,n*4,n*17,3.69,n<0?"Ice Cream Cart":"Hot Dog Cart"),t(e.cypress[3],n*27,0,5.8,"Jacaranda",1.08)}}function lv(i,t,e,n,s,o,r,a,c){const l=s*ve,f=o*he;if(c.push(i.add(n,{terrain:"paint",x:l,z:f,y:Y1(s,o),max:106})),s===0)for(const h of[-2.9,-1.48,1.48,2.9])r.box(46+h,-.063,0,.22,.09,he,"#babbc0");if(o===0)for(const h of[-2.9,-1.48,1.48,2.9])r.box(0,-.054,37+h,ve,.09,.22,"#babbc0");for(const h of In)if(a(t.hydrant,-h*34,h*29,1.27,"Hydrant",1,0,86),a(t.mail,h*32,h*29,1.77,"Mailbox",1,h<0?Un:0,86),a(t.lamp,h*37,h*24,3.42,"Street Light",1,0,130),a(t.lamp,-h*37,h*16,3.65,"Street Light",1,0,130),a(e(t.van),-h*18,h*32.5,4.45,"Delivery Van",1,h*Un/2,70).react="parked",a(e(t.car),h*13,h*32.5,3.61,"Parked Car",1,h*Un/2,70).react="parked",a(e(t.car),h*41.5,-h*12,3.65,"Parked Car",1,h>0?Un:0,70).react="parked",s!==0||o!==0){for(const u of[-1,1]){const d=.63+i.random()*.48;a(e(t.cypress),h*19,u*27,5.35*d,"Street Tree",d)}a(e(t.cypress),h*36.73,0,5.82,"Cypress",1)}}function fv(i,t,e,n,s,o,r){if(o.box(0,.051,0,67,.13,49,e(Za)),n===1&&s===0){for(let a=-3;a<=3;++a)r(t.ladies[a+3],-24,a*7.73,7.28+.21*a,"Painted Lady",.62,-Un/2);for(let a=-1;a<=1;++a)r(e(t.flats),20,a*17,16.86,"Steiner Street",.76,Un/2);for(let a=-2;a<=2;++a)r(e(t.cypress),-3,a*10,7.1,"Cypress",1.25);return}for(const a of In){const c=[],l=i.random()<.41||n>2,f=l?3:5,h=a>0?0:Un;for(let d=0;d<f;++d){const m=(d-(f-1)/2)*66/f;if(l){const g=e(t.flats);c.push(r(g,m,a*13.19,14.2+g.top*.31,"Apartment House",.96,h))}else{const g=.86+i.random()*.19;c.push(r(e(t.ladies),m,a*12.31,10.78*g,"Victorian",g,h))}}const u=r(t.empty,0,14*a,l?37:26,l?"Storefronts":"Victorian Row");Object.assign(u,{children:c,min:u.size*.85,radius:12,gain:.76})}}function hv(i,t,e,n,s,o,r){const a=q1(o,r),c=o>=5&&o<=14&&r<=4&&a>0;if(Vh(o,r)){const u=Ml(-ve*.5,(-he*.5-a)/.94),d=yu(ve*.5,(he*.5-a)/.94),m=(u+d)*.5,g=-a-m*.94,x=(d-u)*1.372+1;for(const p of[e,n]){p.box(0,.34,0,ve,.38,he,"#c7c1af"),p.box(m,.61,g,x,.31,31,"#495165",.7545),p.box(m,.79,g,x,.18,2,"#f5d488",.7545);for(const _ of In)p.box(m+_*7,.79,g+_*7.4,x,.18,4,"#b95f51",.7545);for(const _ of In)for(const v of In)ol(a+_*.94*30+v*22)>45&&p.box(30*_,8,22*v,16,17,16,t(Aa))}return}if(o>=7&&o<=13&&r>=-10&&r<=0&&!c){const u=["#77b0bf","#6298b7","#4f779d","#7b859b","#475978","#dfae7e","#8892a8"],d=["#e6d9bf","#d9cfc3","#aec4ca","#acb9cd","#eedcc8"],m=$c(1-Math.hypot(o-11,r+6)*.108,.31,1);for(const g of In){const x=(74+i.random()*103)*m,p=P_(i,26+i.random()*8,x,t(u),t(d));s(p,g*18,g*(i.random()*9+2),18+x*.4,"Office Tower")}return}const f=o>=5&&r<8||o>-6&&r<-5||o>=-1&&o<=7&&r<15,h=c||i.random()<(f?.9:.36)?2:3;if(i.random()<.09){for(const u of[e,n]){u.box(0,.11,0,75,.48,57,t(Za));for(let d=0;d<8;d++)u.box(i.random()*61-30,5.9,i.random()*47-23,13,11,12,t(Aa))}return}for(const u of In){for(let d=0;d<h;d++){const m=t(Bh),g=t(X1),x=c?22:66/h-1.72,p=c?.754:0,_=f?16+i.random()*30:11+i.random()*10,v=(d-(h-1)*.5)*66/h+(c?u*3:0),b=u*(c?16:13)+i.random()*4-2,y=i.model();y.box(0,_/2,0,x,_,21.5,m).box(0,_,0,x+.86,2.27,22.43,g),f?y.box(-3,_+2,3,x*.38,3.77,8,"#dbd8c3"):y.box(0,_+2.2,0,x*.54,3.15,21.66,g);for(let M=3;M<_;M+=6)y.box(0,M,u*10.8,x*.76,2.47,.57,"#5b7591");y.farAt=143,y.far=i.model().box(0,_*.5,0,x,_,21.54,m).box(0,_+1.14,0,x+.83,2.67,22.33,g),y.far.farAt=775,y.far.far=i.model().box(0,_*.54,0,x,_*1.08,21.54,g),s(y,v,b,x*.56+_*.37,c?"Warehouse":f?"Apartments":"House",1,p).gain=.34}e.box(30*u,5,u*3,10,10,10,t(Aa))}(o===4||r===-5)&&e.box(44,.021,0,.85,.23,he,"#f6b469")}function uv(i,t,e,n,s,o,r,a){const c=t(Za);if(e.box(0,0,0,ve,.26,he,c),n.box(0,0,0,ve,.26,he,c),s==="Lake Merced"&&(o+19)**2+(r-23)**2<9||r===3&&o>=-21&&o<=-20||r===4&&o>=-16&&o<=-14){e.box(0,.19,0,ve,.18,he,"#48afd0"),n.box(0,.19,0,ve,.18,he,"#48afd0");for(let f=0;f<3;f++)e.box(i.random()*70-35,.39,i.random()*56-28,17,.23,2.3,"#8ce4df");return}for(let f=0;f<10;f++){const h=i.random()*78-39,u=i.random()*60-30,d=12+i.random()*17,m=t(Aa),g=i.model().box(0,d*.31,0,3,d*.61,3,"#986246").box(0,d*.68,0,17,d*.44,16,m).box(0,d*.88,0,10,d*.38,10,"#5ca355");g.farAt=143,g.far=i.model(),f%3===0&&g.far.box(0,d*.49,0,23,d,23,m),a(g,h,u,d*.7,"Evergreen").gain=.26}s==="Golden Gate Park"&&e.box(0,.165,0,ve,.12,3,"#eecf9d")}function dv(i,t,e,n){const s=av(i),o=new Map,r=new Map([...tv(i,dn),[dn(10,-9),[D_(i),91,"Transamerica Pyramid"]],[dn(5,-1),[u0(i,!1),52,"City Hall"]],[dn(-4,-14),[u0(i,!0),46,"Palace of Fine Arts"]],[dn(9,-13),[I_(i),39,"Coit Tower"]],[dn(-7,10),[U_(i),112,"Sutro Tower"]],[dn(5,-12),[z_(i),46,"Lombard Street"]],[dn(8,-9),[k_(i),31,"Chinatown"]],[dn(-10,3),[O_(i),47,"Conservatory"]],[dn(13,4),[F_(i),120,"Oracle Park"]]]),a=new Map;for(let c=-17;c<Va.length-17;++c){const[l,f]=Va[c+17];for(let h=l;h<=f;++h){const u=h*ve,d=c*he,m=Y1(h,c),g=i.model(),x=i.model(),p=[],_=(U,B,H,L,N,I=1,O=0,W=1/0)=>{const Y=i.add(U,{x:u+B,z:d+H,y:m+.12,size:L,name:N,scale:I,ry:O,max:W});return p.push(Y),Y},v=sv(h,c),b=h===l&&c>=-5,y=ol(h)<=4&&ol(c)<=4&&!Vh(h,c),M=r.get(dn(h,c)),T=v?t(Za):b?"#edce9d":ev,A=y?nv:"#c6bfb3";for(const U of[g,x])U.box(0,-(m+5.16)/2,0,ve,5+m,he,T),U.box(0,h===0&&c===0?-.14:-.02,0,78,.24,60,A);let S=Vh(h,c)?"Market Street":"City Block",E=48+i.random()*27;if(y&&lv(i,e,t,s,h,c,g,_,p),h===0&&c===0)cv(g,_,e),p.push(...n),S="Alamo Square",E=58;else if(M){const U=_(M[0],0,0,M[1],M[2]);M[3]&&(U.breakable=!0),E=Ml(E,M[1]*1.19)}else if((c===4||c===5)&&h>=12&&h<=14)E=38,S="Ballpark Plaza";else if(h===l&&(c===2||c===5)){const[U,B]=B_(i),H=_(U,0,0,31,"Dutch Windmill"),L=_(B,0,10,0,"");L.y+=28,H.children=[L]}else b?(g.box(0,0,0,ve,.5,he,"#eed19d"),x.box(0,0,0,ve,.5,he,"#eed19d"),S="Ocean Beach"):v?(uv(i,t,g,x,v,h,c,_),S=v):y?fv(i,e,t,h,c,g,_):hv(i,t,g,x,_,h,c);y||(g.farAt=143,g.far=x);const w=i.add(g,{terrain:"block",x:u,z:d,y:m,size:E,name:S,radius:19,children:p,gain:.68});o.set(dn(h,c),w);const P=dn(Yr((h+1)/3),Yr((c+1)/3));a.has(P)||a.set(P,[]),a.get(P).push(w)}}return pv(i,a,e.empty),(c,l)=>{const f=Xo(c/ve),h=Xo(l/he);if(!$1(f,h))return oi;const u=o.get(dn(f,h));return u&&!u.dead?u.y:oi}}function pv(i,t,e){for(let n=0;n<=1;n++){const s=new Map;for(const o of t.values()){const r=o.length,a=o.reduce((g,x)=>g+x.x,0)/r,c=o.reduce((g,x)=>g+x.z,0)/r,l=Xo(a/ve),f=Xo(c/he),h=(n===0?172:546)*(.87+i.random()*.22)*Math.sqrt(r/9),u=n===1?ov(l,f):"Neighborhood",d=i.add(e,{x:a,z:c,size:h,name:u,radius:h*.27,min:h*.91,gain:n===0?.81:1.22,children:o}),m=dn(Yr((l+4)/9),Yr((f+4)/9));s.has(m)||s.set(m,[]),s.get(m).push(d)}t=s}}function mv(i,t,e){function n(s,o,r,a,c,l=!1){for(const f of In)for(let h=0;h<c;h++){const u=(h+i.random()*.8)/c,d=(l?8:11+i.random()*5)/(a-r),m=o+f*(s?2.21:-2.21),g=s?f*Un/2:f>0?0:Un,x=!l&&i.random()<.17,p=l?e.trolley:t(x?e.van:e.car);i.add(p,{ry:g,size:l?7.37:x?4.25:3.46,name:l?"Cable Car":x?"Van":"Car",max:189,onGround:!0,react:l?void 0:"car",cruise:d*(a-r),update(_,v,b,y){if(y>_.max)return;const M=(u+v*d)%1,T=r+(a-r)*(f>0?M:1-M);_.x=s?T:m,_.z=s?m:T,_.y=i.height(_.x,_.z),_.hidden=_.y===oi}})}}for(let s=-5;s<=5;s++)n(!0,(s+.5)*he,-540,1190,s===0?6:14,s===0),n(!1,(s+.5)*ve,-615,450,s===0?4:10,s===0);n(!1,7.5*ve,-1030,222,8,!0),n(!1,11.5*ve,5.5*he,10.5*he,6),n(!0,-7.5*he,-210,1110,7,!0)}function xv(i){R_(i);const t=i.entities.slice(),e=s=>s[Yr(i.random()*s.length)];i.setup({ground:"#43889c",groundY:oi,heading(s){const o=$c(Math.log(s/1.6)/1.68,0,1),r=$c(Math.log(2300/s)/1.87,0,1);return .54*o*o*(3-2*o)*r*r*(3-2*r)},pace:s=>3.8-2*$c(yu(s/1100,(2500-s)/1400),0,1)});const n=rv(i,e);i.height=dv(i,e,n,t),mv(i,e,n),_v(i,e),gv(i)}function gv(i){const t=V1(i);for(let e=-3;e<=3;e++)for(let n=-3;n<=3;n++){const s=e*ve,o=n*he;for(let r=0;r<9;r++){const a=r===7,{m:c,size:l}=t[a?"corgi":"person"+(r+5+e)%5],f=i.random()*256,h=r%2?1:-1,u=1.3+i.random()*1.15;i.add(c,{x:s,z:o,size:l*1.35,name:a?"Corgi":"Pedestrian",max:26,onGround:!0,react:a?"dog":"person",sidewalk:{x:s,z:o},update(d,m,g,x){if(x>d.max)return;const p=i.height(s,o);if(d.hidden=p===oi,d.hidden)return;const _=(f+m*u)%256,v=h===1?_:256-_,b=r%3*.39;d.x=s+(v<72?v-36:v<128?36:v<200?164-v:-36),d.z=o+(v<72?-28:v<128?v-100:v<200?28:228-v);const y=(v<72?Un/2:v<128?0:v<200?-Un/2:Un)+(h===1?0:Un);d.ry=y+.088*Math.sin(6*m+f),d.x+=Math.cos(y)*b,d.z-=Math.sin(y)*b,d.y=p+.12+.064*Math.abs(Math.sin(5*m+f))}})}}}function _v(i,t){function e(r,a,c,l,f,h){const u=i.model();for(let d=0;d<f.length;d++){const[m,g,x]=f[d],p=(d-(f.length-1)/2)*230;u.box(m,oi+.18,p,g+149,1.14,230,"#60ced7").box(m,.1,p,g+47,6.2,230,"#ebd497").box(m,x/2+2,p,g,x,230,"#79b962");const _=Math.max(1,Yr(g/184));for(let v=0;v<_;v++){const b=m+g*((v+.5)/_-.5);if(h==="east"&&v<6||h==="south"&&v>2&&v<_-3){const y=x+5+i.random()*12;u.box(b,x+4,p,g/_,6,230,"#94998c");for(const M of In)for(const T of[-1,0,1]){const A=h==="east"&&v<=2&&d>=9&&d<=10,S=A?40+i.random()*96:y;u.box(b+M*44,x+S*.5+8,p+T*76,74,S,63,A?"#7e9fb8":t(X1))}}else{const y=h==="island"?30:i.random()*95;u.box(b,x+.48*y,p,g/_,y,230,t(Za));for(let M=0;M<5;M++){const T=27+i.random()*62,A=y+i.random()*62;u.box(b+i.random()*151-75,x+A*.52,p+i.random()*187-93,T,A,T,t(Aa))}}}}return i.add(u,{terrain:"land",name:r,x:a,z:c,size:l,radius:l*.41,gain:.62})}e("Marin Headlands",-1570,-3190,851,[[-1200,3300,66],[-900,3600,73],[-740,3820,84],[-760,3560,56],[-620,3480,128],[-500,3180,187],[-470,3100,177],[-580,2550,124],[-645,1690,49],[-470,1260,17]],"marin"),e("Angel Island",380,-2960,621,[[0,371,15],[35,691,49],[-24,729,68],[-110,430,30]],"island"),e("Treasure Island",1970,-1480,355,[[85,196,4],[41,370,8],[0,336,5],[-61,254,24]],"island"),e("East Bay",3490,-340,1040,[[-93,850,51],[-42,1110,4],[7,1140,14],[100,1280,4],[400,1750,8],[790,2200,13],[810,2160,9],[815,2130,8],[957,2340,7],[1033,2470,18],[947,2320,6],[720,2430,28],[757,2350,15],[913,2175,8],[774,2010,5],[914,1770,9],[901,1460,17],[946,1291,47],[867,1060,74],[1056,1080,96]],"east"),e("Daly City",-846,3274,860,[[0,2930,8],[-88,2700,7],[-190,2630,20],[-227,2420,17],[-300,2400,93],[-350,2390,119],[-310,2310,88]],"south");const n=N_(i);i.add(n,{x:329,z:-1901,y:oi,ry:-.55,name:"Alcatraz",size:154}),i.add(L_(i),{x:1320,z:-661,ry:-.53,name:"Ferry Building",size:95});for(let r=-5;r<=7;r++){const a=i.model(),c=95+i.random()*96;if(a.box(0,.9,0,37,6,c,"#ac8861").box(0,8,0,25,11,c*.73,"#f3c9a3").box(0,16,0,28,6.32,c*.78,t(Hh)),r===6)for(let l=0;l<4;l++)a.box(l*7-9,25,-39,3,25,4,t(Ha));i.add(a,{name:r===6?"Pier 39":"Wharf",x:r*ve,z:-1094-c*.5,y:oi,size:c*.43,radius:c*.16})}for(let r=-17;r<Va.length-17;r++){const[a,c]=Va[r+17];for(const l of In){const f=(l<0?a-.5:c+.5)*ve,h=i.model();h.box(l*72,0,0,144,.32,he,"#28bbd2").box(l*26,.24,0,52,.38,he,"#67dcd6"),l<0&&h.box(-6,.47,0,12,.28,he,"#ade9dd"),i.add(h,{x:f,y:oi,z:r*he,size:95,name:"Coastline",terrain:"water",gain:.23})}}const s=[i.model().box(0,0,0,40,.31,4,"#95e8ee").box(18,.22,6,30,.29,6,"#6ad5e5"),i.model().box(0,0,0,23,.29,5,"#7eddde").box(-21,.22,6,43,.21,4,"#3db7d7")];for(let r=0;r<760;r++){const a=i.random()*6820-3280,c=i.random()*6600-3280;if(!$1(Xo(a/ve),Xo(c/he))){const l=t(s),f=.51+i.random()*1.87;i.add(l,{x:a,z:c,y:oi+.14,scale:f,size:22*f,name:"Ocean Swell",gain:.09})}}function o(r,a,c,l,f,h,u,d=!1){const m=Math.atan2(f-c,h-l),g=(c+f)*.5,x=(l+h)*.5,p=[],_=Math.hypot(f-c,h-l);for(const v of In)for(let b=0;b<10;b++){const y=i.random(),M=i.model().box(0,3,0,7,6,16,t(Ha)).box(0,7,-1,6,3,9,"#345578");p.push(i.add(M,{ry:m,size:12,name:"Car",y:58,max:490,update(T,A){const S=((y+A*.026)%1-.5)*_*v;T.x=g+Math.sin(m)*S-11*v*Math.cos(m),T.z=x+Math.cos(m)*S+11*v*Math.sin(m)}}))}i.add(r,{x:g,z:x,y:oi,ry:m,name:a,children:p,size:u,signature:d,gain:d?2.3:1,radius:_*.23})}o(kh(i,!0),"Golden Gate Bridge",-1640,-2164,-1210,-1216,1210,!0),o(kh(i,!1),"Bay Bridge",1936,-1110,1250,-328,712),o(w_(i),"East Span",1915,-1130,3265,-975,657),vv(i,t)}function vv(i,t){function e(s,o,r,a,c){const l=s==="Container Ship",f=s==="Ferry",h=y_(i,s,t(Ha)),u=Math.atan2(r[0]-o[0],r[1]-o[1]),d=l?1.15:.8+i.random()*1.26;i.add(h,{name:s,ry:u,scale:d,y:oi,size:(l?97:f?35:16)*d,update(m,g){const x=(g/a+c)%1;m.x=o[0]*(1-x)+r[0]*x,m.z=o[1]*(1-x)+r[1]*x}})}for(let s=0;s<6;s++){const o=[-4600,-1550-s*54],r=[2620,-1250-s*81];e(s%2?"Container Ship":"Ferry",s%2?o:r,s%2?r:o,90+s*10,s*.146)}for(let s=0;s<7;s++)e("Ferry",[1350,-717],[120-s*161,-2330],41+s*2,s*.147),e("Container Ship",[2460+s*31,-2160],[1710+s*71,3210],103+s*2,s*.171);for(let s=0;s<76;++s){const o=-2410+i.random()*4650,r=s%2?-2520-i.random()*1120:1640+i.random()*730;e("Sailboat",[r,o],[r+190,o+430],33+i.random()*32,i.random())}const n=S_(i);for(let s=0;s<3;s++){const o=i.random()*2*Un,r=Math.cos(o),a=Math.sin(o),c=i.random(),l=170+i.random()*160,f=.9+i.random()*1.54,h=.015+i.random()*.023,u=(s-1)*1870;i.add(n,{name:"Jetliner",size:44*f,scale:f,ry:o,min:27,update(d,m){const g=((c+m*h)%1-.5)*8800;d.x=g*a+u*r,d.z=g*r-u*a,d.y=Math.min(l,f*23)+Math.sin(m*.5)*4}})}}function Cf(i,t,e=!1){const n=i.model(),s=i.random,o=[16756321,6340057,13692915,16745325,16640943,16314844,9426388],r=[10269888,12508134,11520229,10670065,16764076,13227245],a=1/t;for(let c=0;c<t;c++)for(let l=0;l<t;l++){const f=(c+.5)*a-.5,h=(l+.5)*a-.5,u=Math.hypot(f,h);if(u>.485||e&&f>.32&&h<-.2)continue;const d=e?Math.hypot(f-.22,h+.18):u,m=d<.2?.282+s()*.18-d:.049+.08*s(),g=r[Math.floor(s()*r.length)];if(n.box(f,.006,h,a,.012,a,s()<.25?10274157:7832733),!(e&&c===t-3&&[2,3,4].includes(l))){if(s()<.08&&d>.25){n.box(f,.042,h,a*.7,.07,a*.7,4566122);continue}n.box(f,m*.5,h,a*.79,m,a*.8,g).box(f,m+.006,h,a*.86,.026,a*.87,m>.18?16383993:o[Math.floor(s()*o.length)]),m>.17&&n.box(f,m*.62,h,a*.8,.022,a*.81,7379642).box(f,m+.026,h,a*.42,.023,a*.39,g)}}if(e){const c=(t-2.5)*a-.5;for(let l=0;l<10;l++){const f=.112-l*.011;n.box(c,.035+l*.058,-.266,f,.063,f,16775652);const h=.093-Math.max(0,l-6)*.01;n.box(c,.035+l*.065,-.098,h,.065,h,l===9?12774911:5675467).box(c,.057+l*.065,-.098,h+.003,.009,h+.003,9689075)}n.box(-.226,.029,-.04,.365,.065,.114,5156700),n.box(-.095,.106,.137,.01,.16,.01,13908531),n.box(-.095,.172,.137,.044,.02,.044,16512740)}return n}function wf(i,t){const e=i.model();for(let n=0;n<13;n++){const s=n*2.39996,o=.12*Math.sqrt(n),r=o*Math.cos(s),a=o*Math.sin(s),c=.12+i.random()*.19;e.box(r,c*.35,a,.056,c*.7,.056,9591873);const l=t?2997083:i.random()<.5?1607271:3247447;e.box(r,c*.84,a,.176,c*.77,.176,l),e.box(r,c*1.37,a,t?.15:.1,c*.37,t?.15:.1,t?7787839:5618523)}return e}function d0(i,t){const e=i.model();for(let n=0;n<4;n++){const s=n===0?0:.31*Math.cos(n*2.2),o=n===0?0:.31*Math.sin(n*2.2),r=n===0?6:3+Math.floor(i.random()*2);for(let a=0;a<r;a++){const c=(r-a)*.109;e.box(s+a*.012,a*.112+.058,o,c,.117,c*.91,(t?[13796423,13398847,14045994,13259822,11093035,15298612]:[4824662,8366180,9542541,12108986,14411503,16777215])[a])}}return e}function bv(i){const t=i.model();t.box(0,.012,0,.93,.024,.8,15257201);for(let e=0;e<7;e++)t.box(.4-e*.13,.046,0,.093,.061,.75,e%2?7583048:5152342);return t.box(.14,.1,-.19,.36,.2,.24,16774593).box(.14,.21,-.19,.39,.065,.275,15160884).box(.14,.25,-.19,.39,.055,.14,15492144).box(.13,.1,-.069,.119,.15,.02,9062709).box(.412,.18,-.18,.133,.36,.14,16112301).box(.412,.372,-.18,.16,.068,.16,12013107),t}function p0(i,t){const e=i.model();if(e.box(0,0,0,.93,.165,.249,16536894).box(.013,.106,0,.999,.133,.272,2507873).box(.07,.108,0,.98,.129,.174,2507873),t){for(let n=0;n<3;n++)e.box(-.016,.179+n*.077,0,.89-n*.073,.063,.256-n*.026,16251647).box(-.031,.215+n*.077,0,.82-n*.073,.021,.25-n*.026,5151428);for(let n=0;n<2;n++)e.box(-.23+n*.16,.443,0,.096,.12,.13,16741185).box(-.23+n*.16,.51,0,.097,.043,.13,2436678)}else{e.box(-.33,.253,0,.153,.21,.213,16777215).box(-.33,.35,0,.182,.044,.247,12247533).box(-.314,.407,0,.031,.082,.033,16774083);for(let n=0;n<4;n++)for(let s=0;s<2;s++){const o=i.random()<.4?.195:.129;e.box(-.13+.165*n,.163+o*.5,s*.126-.063,.146,o,.111,[16740932,4968382,16758323,14608883,14567987][(n+s*2)%5])}}e.box(-.597,.019,0,.242,.013,.07,15466495);for(const n of[-1,1])e.box(-.81,.013,n*.148,.36,.009,.042,8511984,n*.3);return e}function m0(i,t){const e=i.model();e.box(0,0,0,.977,.136,.141,16775924).box(.483,0,0,.096,.087,.102,16186107).box(.425,.04,0,.075,.083,.133,2379141).box(-.369,.107,0,.152,.117,.03,t).box(-.423,.201,0,.112,.086,.03,t).box(-.407,.039,0,.126,.042,.403,t);for(const n of[-1,1])e.box(-.046,.013,n*.311,.157,.062,.54,14346485,-n*.378).box(-.145,.044,n*.559,.154,.077,.058,t).box(.065,-.054,n*.252,.154,.109,.114,t).box(.128,-.067,n*.252,.062,.063,.07,3559784);return e}function yl(i){const t=wf(i,!1);t.box(0,-.03,0,.93,.073,.71,16177558).box(0,-.031,0,.68,.074,.86,16177558).box(0,.015,0,.81,.052,.67,7515973).box(0,.016,0,.62,.052,.79,7975760);const e=i.model();for(let c=0;c<8;c++){const l=i.random()*.79-.4,f=i.random()*.34-.17,h=.111+i.random()*.15;e.box(l,h*.5,f,.339,h,.31,c%2?15202047:16777215)}const n=i.model();n.box(0,.014,0,.94,.064,.59,16768157).box(.03,.028,.001,.684,.103,.707,9600615).box(-.063,.087,0,.71,.053,.563,8634713).box(0,.19,0,.293,.17,.282,16777215).box(0,.34,0,.239,.149,.235,14698551).box(0,.472,0,.193,.121,.193,16777215).box(0,.554,0,.305,.046,.292,2307667).box(0,.634,0,.172,.134,.166,16764472).box(0,.731,0,.224,.064,.233,14698551).box(0,.782,0,.115,.051,.127,14698551);const s=i.model();s.box(0,.023,0,.846,.119,.514,15913109).box(0,.097,0,.673,.089,.426,9486673).box(0,.191,-.048,.464,.165,.184,15130064).box(0,.28,-.048,.493,.04,.21,8683128).box(.221,.252,.086,.056,.383,.06,16182230).box(.221,.45,.086,.083,.055,.082,4280162);const o=i.model();for(let c=0;c<4;c++){const l=[.293,.55,.47,.27][c];o.box(.047*Math.cos(c*1.7),.012,c*.22-.33,l+.063,.032,.242,6084823).box(.047*Math.cos(c*1.7),.042,c*.22-.33,l,.035,.221,2202334)}const r=i.model().box(0,.045,0,.871,.135,.217,16774103).box(0,.4,0,.023,.741,.029,6898758).box(-.063,.777,0,.166,.063,.029,16737335);for(let c=0;c<5;c++){const l=.075*(5-c);r.box(-l*.5-.036,.197+c*.111,0,l,.112,.052,16775920),c<4&&r.box(l*.35+.034,.183+c*.11,0,l*.69,.11,.05,c%2?16757822:16740664)}const a=i.model().box(0,.046,0,.984,.053,.081,8886959);for(const c of[-.284,.284]){a.box(c,.143,0,.022,.282,.087,15003382);for(const l of[-1,1])for(let f=0;f<6;f++)a.box(c+l*(.018+f*.033),.159-f*.016,0,.012,.174-f*.032,.024,15003125)}return{fog:e,lighthouse:n,caisson:s,lake:o,sail:r,bridge:a,island:t,boat:p0(i,!1),liner:p0(i,!0),air:m0(i,15750216),jet:m0(i,3966920),town:Cf(i,4),metro:Cf(i,6),sf:Cf(i,11,!0),forest:wf(i,!1),jungle:wf(i,!0),mountain:d0(i,!1),mesa:d0(i,!0),vineyard:bv(i)}}function Mv(i){const t=i.model();for(const[a,c,l]of[[0,-.12,.71],[.37,.16,.38],[-.32,.21,.43]])for(let f=0;f<9;f++){const h=l*(1-f/9);t.box(a,l*(f+.5)/12,c,h,l/12,h,f===8?16768835:f%2?16761693:16767617)}const e=i.model();for(const a of[-1,1])for(const c of[-1,1])for(let l=0;l<8;l++){const f=.291-.033*l;e.box(a*f,.05+l*.09,c*f,.115,.107,.115,7951428)}e.box(0,.33,0,.584,.067,.584,10447174).box(0,.701,0,.267,.076,.267,11103301).box(0,.908,0,.107,.415,.107,10181945).box(0,1.17,0,.037,.227,.037,6505782);const n=i.model().box(0,.032,0,.89,.087,.629,13617046).box(0,.14,0,.49,.16,.441,11179392).box(0,.267,0,.403,.123,.368,12429457).box(0,.434,0,.293,.295,.297,3583122).box(0,.65,0,.198,.263,.198,4768913).box(0,.823,0,.166,.163,.166,5558169).box(0,.911,0,.269,.035,.264,4305823).box(-.153,.799,0,.108,.356,.097,4637842).box(.134,.606,.067,.14,.199,.086,4038284).box(-.155,1.011,0,.092,.173,.086,10713665).box(-.155,1.125,0,.118,.135,.113,16760100);for(let a=-1;a<=1;a++)n.box(a*.111,.946,0,.026,.093,.028,3913875);const s=i.model().box(0,.049,0,.958,.107,.65,13536594).box(0,.148,0,.882,.136,.58,5402781);for(const[a,c]of[[-.31,.18],[-.07,.37],[.22,.256]])for(let l=0;l<5;l++)s.box(a-.018*l,.217+c*(l+.5)/5,0,.253-.036*l,c/5,.581-l*.096,16446696);const o=i.model().box(0,.037,0,.994,.082,.799,16769740).box(0,.209,0,.592,.3,.439,16777204).box(0,.368,0,.351,.212,.366,16772582).box(0,.499,0,.257,.086,.263,16448255).box(0,.534,0,.114,.109,.117,16777215).box(0,.651,0,.026,.147,.03,11893053).box(0,.179,.229,.143,.189,.032,8734812).box(0,.283,.224,.081,.066,.044,8538202);for(const a of[-1,1])for(const c of[-1,1])o.box(.4*a,.25,.298*c,.086,.362,.086,16777215).box(.4*a,.43,.298*c,.121,.06,.121,16768694).box(.4*a,.489,.298*c,.07,.078,.07,16777215);const r=i.model().box(0,.67,0,1,.067,.183,13577763).box(0,.726,0,1.04,.056,.211,3612201).box(0,.54,0,.882,.058,.116,14497061).box(0,.591,0,.103,.148,.127,16366387);for(const a of[-1,1])r.box(a*.287,.336,0,.092,.662,.119,15087907).box(a*.287,.097,0,.129,.201,.165,3813176);return{pyramid:t,liberty:n,paris:e,opera:s,taj:o,torii:r}}const{round:wi,floor:Pi,abs:Do,sqrt:Gh,sin:qo,cos:Sl,PI:Ga}=Math,_e=14801604,yn=12170663,zn=14410203,Su=10003876,Ye=4350582,vs=10268343,j1=2704470,Or=5662317,jr=8558426,El=7967833,Js=10507580,K1=[4352336,5406031,6325569,7114828,3695691];function No(i,t){const e=i.model(),n=jn(t),s=(l,f,h,u,d,m,g)=>e.box(l*.01,(f+d/2)*.01,h*.01,u*.01,d*.01,m*.01,g);function o(l,f,h=1,u=3+3*n()){const d=u*.74;s(l,h,f,1,u*.53,1,7952966);const m=K1[Pi(5*n())];s(l,h+u*.32,f,d,u*.55,d,m),s(l,h+u*.84,f,d*.67,u*.22,d*.67,m)}function r(l,f,h,u,d,m=zn,g=Ye,x=0){s(l,x+1,f,h,d*3,u,g);for(let p=0;p<=d;p++)s(l,x+1+3*p,f,h+1,.87,u+1,m);s(l,x+2+3*d,f,h-2,.5,u-2,Su);for(let p=-1;p<=1;p++)s(l+p*h*.19,x+2.5+3*d,f,3,1.1,4,zn)}function a(l,f,h,u,d,m){for(let g=-h+1;g<h;g++)s(l,u,f+g,2*wi(Gh(h*h-g*g)),d,1,m)}function c(){for(let l=-41;l<=41;l+=6)for(const f of[-1,1])n()>.25&&o(l,f*(42+n()*3)),n()>.25&&o(f*(41+n()*3),l)}return e.lattice=!0,{m:e,box:s,tree:o,building:r,disc:a,border:c,rand:n}}function yv(i){const{box:t,tree:e,rand:n,disc:s,border:o}=i;t(0,0,0,95,1,95,jr),s(0,-2,40,1,.6,yn),s(0,-2,38,1.6,.5,El),s(0,-2,24,2.1,.7,_e),s(0,-2,22,2.8,.4,jr);for(let r=-36;r<=36;r++){const a=wi(Gh(1369-r*r)),c=wi(Gh(Math.max(0,25**2-r*r)));for(const l of[-1,1]){const f=l*(c+a)*.5,h=a-c,u=r-2;t(f,2,u,h,11,1,Ye);for(let d=0;d<=4;d++)t(f,2+d*2.75,u,h+1,.79,1,zn);t(f,13.8,u,h,.54,1,j1),r%6===0&&t(f,14.34,u,h,.2,.43,Or)}}for(let r=0;r<32;r++){const a=r*Ga/16;for(let c=24;c<=37;c++)t(wi(c*Sl(a)),14.6,wi(c*qo(a))-2,1,.36,1,r%4?vs:zn)}for(let r=0;r<78;r++){const a=n()*41-20,c=n()*41-20;a*a+c*c<410&&(a+7)**2+(c-1)**2>45&&e(a,c-2,3.1,1.6+3*n())}s(-7,-1,6,3.25,.5,5343370),o(),s(29,33,8,1,3,Ye),s(29,33,9,4,1.2,zn)}function Sv(i){const{box:t,tree:e,disc:n,border:s}=i;t(0,0,0,98,1,90,El),t(-4,1,0,88,.6,72,yn);for(const r of[-1,1]){const a=r*22,c=r*7;t(a,1.6,c,37,7,51,Ye);for(let l=-9;l<=9;l++)for(let f=-13;f<=13;f++){const h=l/9,u=f/13;if(Do(h)+Do(u)>1.68)continue;const d=Do(qo((l+9)*Ga/9)*qo((f+13)*Ga/13)),m=wi(8+7*d+3*(1-h*h)),x=l===0||f===0||Do(l)===9||Do(f)===13?zn:(l+f)%4===0?6717836:f%2?4675944:3952736;t(a+2*l,7,c+2*f,2,m-7,2,Su),t(a+2*l,m,c+2*f,2,1,2,x)}for(let l=0;l<7;l++)e(a-15+l*5,r*36,1.6)}s(),n(9,-34,8,1.7,1,5541518);const o=[4814523,12407618,15052617,5735512];for(let r=0;r<4;r++)t(-1,2,-12+7*r,4,1,6,o[r])}function Ev(i){const{box:t,tree:e,border:n}=i;t(0,0,0,96,1,96,El),t(0,1,0,89,.5,82,yn);for(const s of[-1,1]){for(let o=0;o<29;o++){const r=1+Pi(o*.52),a=s*(32-2*o),c=s*(37-2*r);t(c,1.5,a,4*r,8,2,Ye);for(let l=0;l<2*r;l++){const f=11+wi(1.8*qo(o*.33+l*.16)+1.1*Sl(l*.67)),h=(l+Pi(o/2))%7<=o%6-3&&o%6<5;t(c-r*2+1+l*2,8,a,2,f-8,2,h?j1:l%2?13817812:zn)}}for(let o=0;o<11;o++)e(s*(1.47*o-6),s*(o*3-13),2)}t(0,7,0,24,1.2,4,12044412),n()}function Tv(i){const{box:t,tree:e,building:n,rand:s}=i;t(0,0,0,99,1,66,yn);for(let o=0;o<10;o++){const r=o*9-40,a=wi(3-11*qo(o*.4));t(r,1,a,9,8,28,Ye),t(r,9,a,9,2,29,jr),t(r,11,a,9,.5,2,_e),t(r+2,2,a+14.5,2,7,2,vs);for(const c of[-1,1]){for(let l=0;l<3;l++)e(r+l*2-3,a+c*(4+7*s()),11,2+s()*3);o%3===1&&t(r,11,a+c*8,6,2,6,zn)}}for(let o=-2;o<3;o++)n(o*18,23,13,10,1,_e)}function Av({box:i,tree:t}){i(0,0,0,92,1,85,9084511),i(0,1,0,70,1,54,14533008);for(const e of[-1,1]){for(let n=-3;n<=3;n++)i(n*9,2,e*19,8.8,5,9,14728585),i(n*9,7,e*19,9,2,10,Js),i(n*9,9,e*19,9,1,5,12347203),i(n*9,3,e*14,5,3,1,8411459);i(e*27,2,0,9,5,32,14728585),i(e*27,7,0,10,2,33,Js);for(let n=-3;n<=3;n++)t(18*e,n*4,2,3.3)}i(0,2,20,17,12,15,_e),i(0,14,20,18,2,16,Js),i(0,16,20,12,2,12,Js),i(36,1,-9,8,32,8,14730648),i(36,32,-9,9,4,9,_e),i(36,36,-9,8,3,8,Js),i(36,39,-9,5,2,5,Js)}function Mr(i,t){const{box:e,border:n,building:s,tree:o}=i;if(e(0,0,0,94,1,81,9016704),e(0,1,0,86,1,71,yn),t==="adobe"){s(-20,-12,32,21,13,vs,4482677,1),s(-21,16,30,17,9,vs,Ye,1),s(20,-18,23,22,10,yn,Ye,1),s(19,15,28,23,16,Or,3496560,1),e(0,13,14,23,4,5,Ye),e(14,43,27.5,9,8,1.2,13716278);for(let r=0;r<4;r++)for(const a of[-1,1])e(14+a*r,49-1.6*r,28.3,1.6,2,1,zn)}else if(t==="tesla"){e(0,2,-5,80,8,47,zn);for(let r=0;r<18;r++)e(r*4.2-36,10,-5,1,1,45,vs);for(let r=-3;r<=3;r++)e(r*11,2,23,9,6,11,_e);e(2,11,-5,67,.6,6,12470581)}else if(t==="oracle"){i.disc(0,2,24,2,1,5014928);for(let r=0;r<6;r++){const a=r*.85+.47,c=wi(Sl(a)*33),l=wi(qo(a)*29),f=14+r%3*4;i.disc(c,l,10,2,f,4683402);for(let h=0;h<=f;h+=4)i.disc(c,l,10,2+h,.65,vs);i.disc(c,l,10,f+2,1,zn),i.disc(c,l,6,f+3,1,Su)}}else if(t==="googleplex"){for(const r of[-1,1])for(const a of[-1,1])s(r*24,a*21,26,14,2,_e,Ye,1),s(r*15,a*13,10,14,2,vs,Ye,1),e(r*26,9.55,a*21,14,.5,8,Or);e(0,2,0,20,.5,48,jr);for(let r=-3;r<=3;r++)o(r*8,1,2.5,3.5)}else if(t==="stripe")s(-18,0,23,53,5,_e,4548214,1),s(16,-17,36,18,6,zn,Ye,1),s(17,16,29,22,6,vs,Ye,1);else{for(const r of[-1,1])for(const a of[-1,1]){s(r*21,a*17,34,19,4,_e,Or,1);for(let c=-2;c<=2;c++)e(r*21+c*7,2,a*17+10,1.5,12,1,Js)}e(0,1,0,6,1,62,Js);for(const r of[-1,1])for(let a=-5;a<=5;a++)o(r*5,a*6,2,3.5)}n()}function x0({box:i,building:t}){i(0,0,0,58,1,98,jr);for(const e of[-21,-8]){i(e,1,0,7,1,96,Or);for(let n=-7;n<=7;n++)i(e,2,n*6,1,.4,3,_e);for(const n of[-1,1])i(e,2,n*44,6,.5,2,_e)}i(9,1,0,18,1,85,yn),t(10,2,7,61,1,zn,Ye,1),t(24,-11,4,5,5,yn);for(let e=-4;e<=4;e++)i(5,3,e*6,8,1,2,vs)}const Rv=[["Stripe · Oyster Point","South San Francisco",1,14.1,2.1,0,i=>Mr(i,"stripe")],["SFO","San Bruno",3.9,17.1,4.7,.48,x0],["Oracle · Redwood Shores","Redwood Shores",13.1,27.5,3.5,.44,i=>Mr(i,"oracle")],["Meta · MPK 21","Menlo Park",22,32.9,4.4,.38,Tv],["Stanford University","Stanford",22.4,39.2,5.1,.32,Av],["Google Bay View","Mountain View",30.9,38.4,5.1,.11,Sv],["Googleplex","Mountain View",26.8,40.6,3.1,.23,i=>Mr(i,"googleplex")],["Apple Park","Cupertino",35.5,48.7,5.6,0,yv],["NVIDIA · Voyager & Endeavor","Santa Clara",39.6,45.1,4.5,.04,Ev],["Adobe · Founders Tower","San Jose",46,49.8,3.7,.51,i=>Mr(i,"adobe")],["Netflix","Los Gatos",38.5,57,3.6,.22,i=>Mr(i,"netflix")],["Tesla Fremont Factory","Fremont",38,31,5,-.46,i=>Mr(i,"tesla")],["San Jose Mineta Airport","San Jose",44.3,45.1,4.3,-.52,x0]];function Cv(i,t,e,n,s,o,r){i.offices=[];for(const[a,c,l,f,h,u,d]of Rv){const m=No(i,Math.round(l*1441));d(m),t[a]=m.m;const g=e(a,a,l,f,h,u,1.28);Object.assign(g,{locality:c,breakable:!0,min:h*26,campus:!0}),i.offices.push(g)}for(const[a,c,l,f]of[["San Mateo",5,24,6.4],["Fremont",37,25,5.7],["Palo Alto",26.4,37,3.1],["Mountain View",30,43,2.9],["Sunnyvale",34,44,2.7],["Santa Clara",41,49,2.7],["Cupertino",31,50,3],["Milpitas",45,38,4.5],["San Jose",51,50,6.2],["Redwood City",16,32,5.8],["Campbell",41,54,3],["Los Gatos",39,61,3.2]])t[a]=Pv(i,wi(c*923),a==="San Jose"),e(a,a,c,l,f,a==="San Jose"?.42:.08,1.3).breakable=!0;for(const[a,c,l,f,h]of[["San Mateo Bridge",15.1,22,14.6,.17],["Dumbarton Bridge",26,31.3,8.6,.19]]){const u=i.model();u.box(0,.026,0,1,.009,.055,11840673).box(0,.031,0,1,.005,.041,Or);for(let m=-10;m<=10;m++)u.box(m*.045,.008,0,.014,.035,.035,yn);for(const m of[-1,1])u.box(m*.46,.034,0,.012,.002,.037,_e);const d=i.add(u,{name:a,x:c*1e3,z:l*1e3,ry:h,scale:f*1e3,size:f*415,gain:.75,radius:f*287,min:320,breakable:!0});t[a]=d.m}Lv(i,t,e,n,s.map(r),o)}const Br=[11630940,9265227,9861480,10653819,7693147,8945524,6906982,11968906],ko=6383979;function wv(i,t,e){const{m:n,box:s,tree:o,rand:r,building:a}=No(i,t);n.houses=[];const c=No(i,t),l=No(i,t);n.farAt=2250,n.far=c.m,c.m.farAt=6800,c.m.far=l.m;function f(...m){s(...m),c.box(...m),l.box(...m)}const h=e==="court",u=[8950890,9869427,9345390,8294500][t%4];if(f(0,0,0,100,1.2,100,ko),f(0,1.2,0,93,.35,93,u),e==="shops"){f(0,1.55,0,87,.35,86,8750981);for(let m=-1;m<=1;m++){const g=m*28,x=m===1?8:-19;a(g,x,21,33,m===0?3:2,_e,6650496,1);for(const p of[c,l])p.box(g,2,x,22,m===0?10:7,34,12959922);for(let p=0;p<7;p++)s(g-10+p*3,2,14,1,.25,13,_e);for(let p=0;p<4;p++)o(g-10+p*7,37,2,8)}return n}const d=e==="park";for(const m of[-1,1]){const g=m*23;if(d&&m===1){f(0,1.55,23,89,.25,42,7638613),f(-16,1.8,23,44,.4,27,4880726),s(-16,2.2,23,1,.2,27,_e);for(const p of[-1,1])s(-16+p*21,2.2,23,2,2,9,_e);f(26,1.8,21,21,.4,31,12879716);for(let p=-4;p<=4;p++)o(p*10,42,2,6+r()*4);continue}const x=h&&m===1;if(f(x?-12:0,1.55,g,x?76:100,.35,5,ko),x){f(23,1.55,g,13,.4,11,ko),f(36,1.55,g,10,5,15,Br[t%8]);for(let p=-1;p<=1;p++)o(43,g+p*10,1.6,7)}for(const p of[-1,1])for(let _=0;_<5;_++){const v=_*18-36,b=g+p*(11+r()*2);if(x&&_===4)continue;const y=r()<.17?6:3.5,M=10+Pi(r()*4),T=Br[Pi(r()*Br.length)];if(!_&&p===m){const A=No(i,t);A.box(0,0,0,M,y,10,_e);for(let S=0;S<3;S++)A.box(0,y+S,0,M+1,1,12-S*4,T);A.box(-3,0,-p*5,6,4,5,yn),A.box(2.6,1.5,-p*5,3,1.5,.6,Ye),s(v-3,1.6,g+p*5,5,.28,6,13090219),n.houses.push({x:v*.01,z:b*.01,m:A.m});continue}s(v,1.55,b,M,y,10,r()<.5?_e:yn);for(let A=0;A<3;A++)s(v,1.55+y+A,b,M+1,1,12-A*4,T);if(s(v-3,1.55,b-p*5,6,3.4,5,yn),s(v-3,4.95,b-p*5,7,1.25,6,T),s(v-3,1.6,g+p*5,5,.28,6,13090219),s(v+2.6,3.1,b-p*5,3,1.5,.6,Ye),c.box(v,1.55,b,M,y,10,_e),c.box(v,1.55+y,b,M+1,2,12,T),l.box(v,1.55,b,M+1,y+2,12,T),r()<.65){const A=v+6,S=g+p*6,E=5+r()*5;o(A,S,1.6,E),c.box(A,3,S,6,E*.72,6,K1[_])}r()<.13&&(s(v+1,1.6,g+p*20,8,.25,4,_e),s(v+1,1.85,g+p*20,7,.25,3,5540761))}}return n}function Pv(i,t,e){const{m:n,box:s,tree:o,building:r,rand:a}=No(i,t);s(0,0,0,98,1,98,ko);for(let c=-1;c<=1;c++)for(let l=-1;l<=1;l++){const f=c*31,h=l*31;s(f,1,h,28,.5,28,11184538);const u=(e?3:1)+Pi(a()*(e?6:3));if(!c&&!l&&(e||t%2))s(f,1.5,h,26,.5,26,El),s(f,2,h,6,1,24,_e),s(f,2,h,24,1,6,_e);else if(!e&&a()<.43)for(const d of[-1,1])s(f,1.5,h+6*d,21,4,9,yn),s(f,5.5,h+6*d,22,1,10,Br[t%8]),s(f,6.5,h+6*d,22,1,6,Br[t%8]);else r(f-4,h,13,21,u,a()<.5?yn:_e,5269879,1),s(f+8,1.5,h-4,8,5,13,9927786),s(f+8,6.5,h-4,9,1,14,zn);for(let d=-1;d<=1;d++)o(f+10*d,h+12,1.6,5)}return n}function Wa(i,t,e=0){if(t<5700-e||t>72700+e)return!1;const n=Math.max(-1700,.8*t-19300,1.42*t-54500),s=Math.min(56800,.86*t+19400,68500-.2*t);return i>n-e&&i<s+e}function Dv(i,t){const{box:e,m:n,tree:s}=No(i,t);e(0,0,0,100,2.4,100,ko),e(0,2.4,0,86,.6,86,jr),e(-12,3,0,76,.6,10,ko),e(21,3,0,20,.65,17,ko);for(const o of[-1,1])for(let r=0;r<3;r++){const a=(r-1)*28,c=o*23,l=Br[(t+r+o)%8];e(a,3,c,21,7,19,_e),e(a,10,c,23,2,21,l),e(a,12,c,23,3,13,l),e(a-4,3,o*10,8,.6,10,yn),s(a+8,o*10,3,13)}return n}function Iv(i,t,e,n){const s=t.scale*.482,o=t.scale*.066,r=i.add(e,{name:"Car",x:t.x,z:t.z,y:t.scale*.014,size:o,scale:o,min:52,subdivision:!0,update(a,c,l,f){if(f<a.min)return;const h=(n+c*.19)%4,u=Pi(h),d=2*(h-u)-1;a.ry=u*Ga/2,a.x=t.x+s*(u===0?-1:u===1?d:u===2?1:-d),a.z=t.z+s*(u===0?d:u===1?1:u===2?-d:-1)}});t.children.push(r)}function Lv(i,t,e,n,s,o){const r=jn(875662),a=1800,c=["homes","court","park","shops"];for(let h=0;h<16;h++)t["valley"+h]=wv(i,420+h,c[h%4]);for(let h=0;h<4;h++)t["court"+h]=Dv(i,578+h);const l=[9719872,13158074,3688791,7504522].map(h=>{const u=i.model().box(0,.16,0,.41,.24,1,h).box(0,.34,-.05,.39,.17,.56,Ye).box(0,.44,-.05,.39,.06,.43,h);return u.lattice=!0,u});function f(h,u,d){const m=d<a,[g,x]=o(h,u);if(n(g,x)||x>30&&x<41&&g>x-5&&g<x+1.5)return;for(const M of[-1,1])for(const T of[-1,1]){const[A,S]=o(h+M*d*.45,u+T*d*.45);if(n(A,S)||n(A,S-(S>33?1.4:.38)))return}if(s.some(([M,T,A])=>Math.max(Do(M-h),Do(T-u))<A*.51+d*.47))return;const p=r(),_=p<.1?3:p<.19?2:p<.46?1:0,v=m?"Residential Court":["Residential Block","Cul-de-sac","Neighborhood Park","Shopping Center"][_],b=m?"court"+Pi(r()*4):"valley"+(Pi(r()*4)*4+_),y=e(v,b,g,x,d*75e-5,Pi(r()*4)*Ga/2,.44);if(y){Object.assign(y,{min:52,radius:d*.26,scale:d,subdivision:!0,children:[]});for(const M of y.m.houses||[]){const T=Sl(y.ry),A=qo(y.ry),[S,E]=o(h+d*(M.x*T+M.z*A),u+d*(M.z*T-M.x*A));y.children.push(i.add(M.m,{x:S*1e3,z:E*1e3,y:d*.0155,ry:y.ry,name:"Ranch House",size:d*.094,scale:d,min:y.min,subdivision:!0}))}return Iv(i,y,l[Pi(r()*4)],r()*4),y}}for(let h=3;h<41;h++)for(let u=-1;u<32;u++){const d=(u+.5)*a,m=(h+.5)*a;if(!(!Wa(d,m,-2200*r())||f(d,m,a)))for(const g of[-450,450])for(const x of[-450,450])f(d+g,m+x,a/2)}for(const[h,[u,d,m]]of[[33.6,38.7,1.52],[35.4,39.6,1.38],[36.8,40.5,1.35],[31.9,34,1.7],[30.4,32.9,1.53],[29.1,31.6,1.3],[20.6,30.1,1.19]].entries()){const g=i.model(),x=[8492672,12032629,5540745,8298119,11370601,7379353,10453352];g.box(0,0,0,1.15,.03,.85,11576709).box(0,.018,0,1.06,.012,.76,x[h]),i.add(g,{x:u*1e3,z:d*1e3,scale:m*1e3,size:m*674,name:"Salt Pond",ry:-.46,gain:.11})}}function Z1(i){const t=i.model();function e(n,s,o,r,a,c,l){t.box(n/40,(o+c/2)/40,s/40,r/40,c/40,a/40,l)}return{model:t,block:e}}const Tl=2647379,as=4293723,Ja=8956512,Qi=10198169,Ze=15791085,Ui=14275774,Eu=14793336,Jo=4361911,Pf=11333868;function Tu(i,t,e,n,s=5){i(t,e,n,s*.16,s*.16,s*.6,7820097),i(t,e,n+s*.27,s*.62,s*.62,s*.42,Tl),i(t,e,n+s*.66,s*.37,s*.37,s*.34,as)}function J1(i,t,e,n,s=0){for(let o=0;o<6;o++){const r=n*(1.1-.175*o);i(t,e,s+o*n/6,r,r*.88,n/6,[as,7570529,8948352,Qi,12964817,Ze][o])}}function Uv(i){i(0,1,0,39,23,2,Ja),i(0,-4,0,32,21,3,6918734);const t=[5,6,5,3,3,4,3,2,2,1,2,1,0];for(let e=0;e<t.length;e++){const n=t[e],s=3*e-18;i(s,n,2,3,5,1.35,12827777),i(s,n,3.35,3,3,1,Jo)}i(-12,-5,3,12,13,12,9013637),i(-12,-5,15,11,12,4,12104616),i(-13,-5,19,9,9,2,13815745),i(-12,1,3,5,3,14,12828078),i(-14,1,3,2,2,12,10721935),i(-8,1,3,2,2,14,12367271),i(-16,2,3,1,1,10,14076082),i(-11,2,8,1,2,6,14341316);for(const[e,n,s]of[[-7,-10,13],[-4,-9,11],[-2,-8,9]])i(e,n,3,5,7,s,Qi),i(e,n,s+3,4,5,2,Ui);i(3,-9,3,9,8,14,Qi),i(3,-9,17,7,7,2,Ui),i(3,-5,3,6,4,6,7962488),i(3,-6,18,2,5,2,Pf),i(3,-4,9,2,1.5,10,15990783),i(3,-4,9,3,4,1,Pf),i(3,-2,4,2,1.5,6,14088959),i(3,-1,3,4,4,1.4,Pf),i(13,-7,3,12,12,9,Qi);for(const[e,n]of[11,11,10,9,7,4].entries())i(8+n/2,-6.5,12+2*e,n,n+1,2,e<2?11183768:e<5?13289402:15065556);i(8,-6,6,1,6,12,8750982),i(9,-1,8,1.5,1,10,12038822);for(const[e,n,s]of[[-13,11,7],[-9,11,9],[-6,12,5],[11,9,5]])i(e,n,2,5,5,s,Qi),i(e,n,2+s,3,3,2,Ui);for(const[e,n,s]of[[-14,-7,21],[-11,-8,21],[-4,-2,3],[-1,-4,3],[-15,3,3],[-18,1,3],[-2,7,2],[2,9,2],[5,7,2],[8,6,2],[14,7,2],[17,4,2]])Tu(i,e,n,s,3+e*e%3)}function zv(i){i(0,0,0,30,36,1,as),i(0,0,0,36,29,1,6389846);const t=[[-5,5],[-8,8],[-9,9],[-9,8],[-8,9],[-8,10],[-9,10],[-9,10],[-10,10],[-10,9],[-9,9],[-8,9],[-8,8],[-12,8],[-8,7],[-6,5],[-4,2]];for(const[e,[n,s]]of t.entries()){const o=(n+s)/2,r=e*2-16;i(o,r,1,s-n+3,2,1,14141069),i(o,r,2,s-n+1,2,1,6473158),e>0&&e<16&&i(o,r,3,s-n-1,2,1,2329779),e>1&&e<15&&i(o,r,4,s-n-5,2,1,e<4||e>12?2389416:2252435)}for(const[e,n,s]of[[-13,-11,9],[-14,-3,8],[-14,3,9],[13,-9,7],[15,1,6],[13,11,9]])J1(i,e,n,s,1);i(-10,10,4,7,2,1,3847588),i(-11,10,5,2,2,1,8747374),i(-11,10,6,1,1,1,Ui);for(const[e,n]of[[-11,-6],[-16,7],[-12,14],[10,6],[11,-14],[8,15],[-10,-15]])Tu(i,e,n,1,4);i(-1,15,3,1,4,2,11367506),i(4,14,3,1,4,2,12158810),i(3,-4,5,1,3,1,9784124),i(3,-4,6,1,2,1,Ze),i(3,-4.5,7,1,1,2,Ze),i(-4,1,5,3,1,.55,8440290),i(5,6,5,2,1,.55,8440290)}function Fv(i){for(const[t,e,n]of[[4,0,24],[-8,-2,16]])for(let s=0;s<8;s++){const o=n*(1.18-s*.14);i(t,e,s*n/8,o,o*.92,n/8,[Tl,as,7700582,8550771,Qi,12701393,Ze,Ze][s]),s>2&&s<6&&i(t-1,e+o*.45,s*n/8,3,2,n/8,Ze)}for(let t=-3;t<=3;t++)Tu(i,t*4.5,14-Math.abs(t),1,t%2?4:3)}function Nv(i){for(let t=-8;t<=8;t++){const e=2*Math.round(Math.sqrt(81-t*t));if(i(0,2*t,0,e*2,2,4,8551797),i(0,2*t,4,e*2-3,2,1,as),Math.abs(t)>6)continue;const n=2*Math.round(Math.sqrt(47-t*t));i(0,2*t,5,n*2,2,1,1790604);for(const s of[-1,1])i(s*(n+1.5),2*t,5,3,2,2+t*t%4,Qi)}for(const t of[-8,-4,0,4,8])i(t,-14,4,4,4,4+t%3,Ui);i(-7,2,6,6,6,1,9601897),i(-7,2,7,4,4,2,Tl),i(-7,2,9,2,2,1,Qi),i(7,7,6,1,1,1,8483689)}function Ov(i){const t=[0,-1,-2,-1,-1,0,2,2,1,0,0,1,1,-1,-3,-3,-4,-5,-6,-8];for(const[e,n]of t.entries()){const s=2*e-19;i(s,n,0,2,4,1,5483176);for(const o of[-1,1]){const r=3+(e*e%5<2?1:0);for(let a=0;a<r;a++){const c=3+a;i(s,n+o*(2+3*a+c/2),0,2,c,a*3+3,[9453094,13392693,15308119,15842941][a])}}}for(const e of[-12,-2,9])i(e,9,7,3,4,5,12406576)}function Bv(i){i(0,0,0,31,35,1,15385738);for(let t=-8;t<=8;t++){const e=t*.65,n=10-Math.abs(t);i(e,t*2,1,n+4,2,1,14996663),i(e,t*2,2,n,2,1,t%3?16182996:15327947);for(const s of[-1,1]){const o=3+Math.abs((t*t+s)%4)+(s<0?2:0);i(e+s*10,t*2,1,7,2,o,s<0?10250320:13140307),i(e+s*11,t*2,o+1,4,2,o*.5,s<0?11766126:14918513)}}}function kv(i){i(0,0,0,36,26,1,14126424);for(const[t,e,n]of[[-12,1,1],[0,-5,-1],[12,3,0]])i(t,e,1,11,10,2,11227441),i(t,e,3,9,8,3,12738868),i(t,e,6,6,5,8,11619372),i(t,e,14,6.5,5.5,1,15702375),n&&(i(t+n*4,e,5,2,3,7,11290921),i(t+n*4,e,12,2,3,1,15702375))}function Hv(i){i(0,0,0,36,30,1,7640144);for(const[t,e,n]of[[-13,-7,18],[-6,-11,21],[1,-4,30],[12,-7,22],[-11,8,18],[12,9,15]]){const s=n/9;i(t,e,1,s*1.7,s*1.7,4,9455918),i(t,e,5,s,s,n*.69,11952184);for(let o=0;o<4;o++){const r=(3.6-o*.62)*s;i(t+(o%2-.5)*1.2,e,n*(.4+o*.14),r,r,n*.18,o%2?Tl:as)}}i(-1,10,1,3,10,1,14730113)}function Vv(i){i(0,0,0,35,31,1,4296364);for(const t of[-1,1]){i(t*15,0,1,9,29,9,Qi),i(t*15,0,10,9,29,2,as),i(t*11,4,1,5,18,5,8617328),i(t*12,0,6,2,6,8,Ui);for(let e=0;e<6;e++){const n=12-Math.floor(e*e*.18);i(t*(e*2+1),0,n-1,2,4,1,Ui),i(t*(e*2+1),0,n,1,4,14-n,Ui)}}i(0,0,14,39,6,1,15590603),i(0,0,15,39,4,1,7368551),i(0,0,16,39,.58,.5,16765304)}function Q1(i,t){return[["Yosemite","yosemite",247,4,83,Uv],["Lake Tahoe","tahoe",207,-144,72,zv],["Mount Shasta","shasta",19,-402,94,Fv],["Death Valley","badwater",480,151,103,Bv],["Grand Canyon","canyon",925,196,148,Ov],["Crater Lake","crater",23,-569,91,Nv],["Sequoia National Park","grove",325,133,63,Hv],["Big Sur","bixby",68,172,47,Vv],["Monument Valley","mittens",1082,91,98,kv]].map(([n,s,o,r,a,c])=>{const{model:l,block:f}=Z1(i);return c(f),t[s]=l,[n,s,o,r,a,0,1.34]})}const sn=7906489,Oi=4744577,se=16050381,Ls=12081978,oo=4805217,po=15117637,Xa=4561028,$o=13350554,Gv={modern:[sn,Oi,14800586,11717845],old:[15454125,14727556,12618348,15260868],coastal:[15457988,15182984,14862720,15920865],tropical:[8504763,14860452,15788245,10009021]};function Wv(i,t,e){const n=Gv[t],s=t==="old",o=t==="coastal";i(0,0,-1,33,29,4,o?12692085:9737610),i(0,-1,3,32,21,1.2,9869456),i(0,3,3,34,1,1.6,se),o&&i(0,12,3,33,7,1.5,Jo);for(let r=0;r<6;r++)for(const a of[-1,1]){const c=(e*17+r*13+a+19)%11,l=s?3+c%4:3+c%8,f=a*13,h=r*4.6-12;if(o&&r===5)continue;const u=n[(e+r+(a>0?2:0))%4];i(f,h,4,5,3.9,l,u),i(f,h,4+l,5,4,1,s?Ls:c%2?Ui:oo)}for(let r=-1;r<=1;r++){const a=3+(e*5+r*3+7)%7;i(r*6,-12,3,5,4,a,n[r+1]),i(r*6,-12,a+3,5,4,1,s?Ls:se)}}function Se(i,t,e,n,s,o=5){i(t,e,4,o,o,n-4,s),i(t,e,n,o,o,1,se);for(let r=8;r<n-1;r+=4)i(t,e,r,o+.4,o+.4,.94,11718366)}function Ra(i,t,e,n,s){i(t,e,4,2,2,n-4,se),i(t,e,n*.67,7,7,2,Oi),i(t,e,n*.67+2,6,6,1.4,s),i(t,e,n*.67+3.4,4,4,1.5,se),i(t,e,n-3,1,1,6,s)}function Xv(i,t,e,n,s){for(const o of[-1,1])i(t+o*5,e,4,3,4,n-4,s);i(t,e,n-3,8,4,3,s),i(t,e,n,15,5,1.5,se)}function Ca(i,t,e,n,s,o){for(const[r,a]of[1,.9,.72,.42].entries())i(t,e,n+r*s/7,s*a,s*a,s/7,o)}function qv(i,t){for(let e=0;e<3;e++){const n=17-e*4;i(0,0,4+e*6,n-3,n-6,4,t),i(0,0,8+e*6,n,n-3,1.6,2511201),i(0,0,9.6+e*6,n-3,n-5,1,4816514);for(const s of[-1,1])i(s*(n-6)*.5,(n-5)*.5,4+e*6,1,1,4,po)}i(0,0,22,1,1,5,po)}function $v(i){i(0,5,4,30,18,1,3306891),i(1,-4,5,19,13,1,8948104),i(-1,3,5,12,6,1,7633777),Se(i,-6,-6,20,sn,4),Se(i,-1,-7,15,Oi,4),Se(i,8,-3,19,8627388,4),Se(i,3,1,14,oo,4);for(let t=0;t<4;t++)i(-3,0,6+t*5,6-t,6-t,5,6986421);i(-3,0,26,1,1,7,se),i(4,-7,6,5,5,16,$o);for(let t=0;t<3;t++)i(4,-7,22+t*2,4-t,4-t,2,se);i(4,-7,28,1,1,4,Oi),i(-8,10,5,7,6,1,Ja),i(-8,10,6,5,4,3,$o),i(-8,10,9,3,3,5,4295800),i(-8,10,14,2,2,4,7783847),i(-8,10,18,4,3,1,Xa),i(-10,10,14,1,1,6,Xa),i(-10,10,20,1.6,1.6,2,po),i(-6.4,11.3,13,1,1,2,3305322)}function Yv(i){i(0,9,4,32,7,1.1,Jo),i(-5,3,4,12,5,8,13937255),i(-5,3,12,12,5,2,oo);for(let t=-9;t<=0;t+=3)i(t,6,6,1,1,5,6969419);i(-1,3,4,4,4,17,13410914),i(-1,3,17,4.5,4.5,4,se),i(-1,5.3,18,1,1,2,oo),i(-1,3,21,5,5,1,po),i(-1,3,22,3,3,3,oo),i(-1,3,25,1,1,3,po);for(let t=0;t<7;t++)i(7,-4,4+3*t,6-t*.78,6-t*.78,3,sn);i(3,9,5,2,10,1,12104854),i(9,10,5,4,1,1,14835780)}function jv(i){Se(i,-8,-5,19,sn),Se(i,7,-5,22,Oi),Se(i,-8,3,12,12900059,4);const t=15223339;for(let e=0;e<7;e++)for(const n of[-1,1])i(n*(5-.63*e),3,4+2*e,2,3,2,t);i(0,3,10,9,4,1.3,Ze),i(0,3,18,6,5,2,t);for(let e=0;e<5;e++)i(0,3,20+e*2,e>2?1:2,e>2?1:2,2,e%2?t:Ze);i(0,10,4,19,3,1,6261082);for(let e=0;e<4;e++)i(e*5-8,10,5,4,3,2,14985384)}function Kv(i){i(0,10,4,29,3,1.5,4691113),i(-3,-2,4,8,8,17,3161677);for(const[t,e,n]of[[-5,-4,27],[-1,0,26],[-5,0,22],[-1,-4,23]])i(t,e,21,4,4,n-21,2504519),n>24&&i(t,e,n,1,1,6,Ze);for(let t=0;t<4;t++)i(6,-3,4+5*t,6-.7*t,6-.7*t,5,oo);for(const t of[-1,1])i(6+t,-3,24,1,1,4,se);Se(i,5,4,13,sn,4),Se(i,-6,5,11,$o,4)}function Zv(i){i(0,11,4,31,5,1,Jo);for(let t=0;t<6;t++)i(5-t*.33,-4,4+4*t,7-t*.59,7-t*.59,4,sn);Se(i,6,4,19,Oi,4),i(-4,1,4,2,2,25,se);for(const t of[10,20])i(-4,1,t,5,5,5,12997486),i(-4,1,t+2,6,6,1,16037549);for(const t of[-1,1])i(-4+t*2,1,4,1,1,6,13164514);i(-4,1,29,1,1,3,Ls)}function Jv(i){i(0,8,4,24,4,1,Eu);for(const[t,e,n]of[[-4,-2,12],[7,3,8]])for(let s=0;s<4;s++)i(t,e,4+s*n*.25,14-s*3,12-s*2,n*.25,s===3?Qi:as);i(-4,-2,16,4,3,2,oo),i(-4,-2,18,3,2,7,Ze),i(-4,-2,24,14,2,2,Ze),i(-4,-2,26,2.4,2,3,Ze)}function Qv(i){for(const t of[-5,5]){for(let e=0;e<6;e++){const n=6-e*.7;i(t,0,4+e*3,n,n,2.3,sn),i(t,0,6.3+e*3,n,n,.7,se)}i(t,0,22,1,1,6,Ze)}i(0,0,13,10,2,2,Oi)}function tb(i){for(const t of[-6,0,6])Se(i,t,-1,19,sn,4),i(t+1,-1,9,4,5,10,sn);i(0,-1,20,22,6,2,se),i(0,-1,22,18,4,1,3443360),i(0,10,4,28,6,2,Jo);for(const t of[-1,1])i(t*7,6,4,3,3,7,as)}function eb(i){for(let t=0;t<9;t++){const e=9-t*.93;i(0,-2,4+t*3,e,e,3,t%2?10009286:sn)}i(0,-2,31,1,1,6,se),Se(i,-7,1,14,se,4),Se(i,7,2,17,7373710,4),i(0,9,4,16,5,1,4893635)}function nb(i){for(let t=0;t<20;t++){const e=t*Math.PI/10,n=Math.round(Math.cos(e)*9),s=Math.round(Math.sin(e)*7),o=9+(s<0?4:0);i(n,s,4,2.6,2,o,14070147),t%2===0&&i(n,s,5,3,2.6,5,8805440),i(n,s,o+4,3.4,3,1,se)}i(0,0,4,10,7,1,Eu)}function ib(i){i(0,0,4,16,9,8,11883067);for(const[t,e,n,s]of[[0,-2,Ls,12],[-6,3,Xa,7],[6,3,po,7],[0,5,5474991,6]])i(t,e,11,4,4,s,se),Ca(i,t,e,11+s,6,n),i(t,e,14+s,1,1,2,po)}function sb(i){i(0,0,4,16,12,7,$o),Ca(i,0,0,11,12,6062481);for(const t of[-1,1])for(const e of[-1,1])i(8*t,6*e,4,1.6,1.6,15,se),i(8*t,6*e,19,1,1,3,Oi)}function ob(i){i(0,0,4,20,13,4,$o);for(const t of[-4,4])for(let e=-8;e<=8;e+=3.2)i(e,t,8,1.6,1.6,7,se);for(const t of[-8,8])i(t,0,8,1.6,1.6,7,se);i(0,0,15,20,11,2,Ui),i(0,0,17,14,11,1.5,se),i(0,0,18.5,7,11,1.5,se)}function g0(i){i(0,0,4,18,10,7,13871995),i(0,0,11,19,11,2,Ls);for(const t of[-7,7])i(t,3,11,4,4,6,se),i(t,3,17,5,5,2,Ls),i(t,3,19,2,2,2,oo);i(0,6,5,4,3,5,7096635),i(0,9,4,13,3,1,Ja)}function rb(i){for(let t=0;t<6;t++)i(3*t-8,3,4,2,5,7,$o);i(0,3,11,20,6,3,Ui),i(0,3,14,7,4,2,Xa),Ra(i,6,-7,23,Ls)}function _0(i){Se(i,-5,-1,18,Oi),Se(i,1,0,14,11846081),Ra(i,7,-5,26,13410648),i(1,8,4,17,4,1,Ja)}function Nc(i,t){const e=[sn,12701652,11371622,Oi];for(let n=0;n<5;n++){const s=13+(t*7+n*5)%11-(n>2?6:0);Se(i,[-6,0,6,-4,3][n],n>2?4:-4,s,e[(n+t)%4],n>2?4:5)}}function yr(i,t){i(0,8,4,29,5,1.5,Jo),i(0,3,4,20,3,1,Eu);for(const e of[-7,0,7])Se(i,e,-4,14+(e+t)%9,e===0?sn:se);for(const e of[-8,6])i(e,1,4,4,3,3,as)}const ab=[["New York",-74.01,40.73,323,"modern",$v],["Chicago",-87.63,41.88,284,"modern",Kv],["Seattle",-122.33,47.6,124,"modern",i=>{Se(i,5,-4,18,Oi),Ra(i,-4,1,25,15174713)}],["Toronto",-79.38,43.65,224,"modern",i=>{Se(i,-6,-4,17,sn),Ra(i,1,1,28,Ls),Ca(i,7,5,4,7,Ze)}],["Houston",-95.37,29.76,238,"modern",Nc],["Miami",-80.19,25.76,190,"coastal",yr],["Washington DC",-77.17,38.71,130,"old",i=>{i(0,0,4,19,8,7,se),Ca(i,0,0,11,8,Ze),i(-8,7,4,2,2,14,se)}],["Bogotá",-74.07,4.71,329,"tropical",Nc],["Lima",-76.47,-11.47,169,"coastal",yr],["Rio de Janeiro",-43.61,-22.91,378,"coastal",Jv],["Santiago",-70.42,-34.06,286,"modern",i=>{J1(i,-4,-4,16,4),Se(i,6,0,22,sn)}],["Brasília",-47.88,-15.79,311,"tropical",i=>{for(const t of[-2,2])Se(i,t,-3,24,se,3);Ca(i,-7,5,4,7,se),i(7,5,4,3,3,2,Ze),i(7,5,6,7,7,2,se)}],["London",-.93,51.92,186,"old",Yv],["Madrid",-3.7,40.42,245,"old",g0],["Rome",12.5,41.9,256,"old",nb],["Berlin",13.4,52.52,219,"old",rb],["Athens",22.4,37.96,208,"old",ob],["Stockholm",17.94,60.07,215,"old",i=>{g0(i),i(0,11,4,32,5,1,Jo)}],["Moscow",37.62,55.75,321,"old",ib],["Istanbul",27.9,41.06,245,"old",sb],["Marrakesh",-7.44,31.63,255,"old",i=>{i(0,1,4,17,11,6,12550228),i(-5,-1,10,5,5,11,14725504),i(-5,-1,21,3,3,3,Xa)}],["Addis Ababa",38.76,9.03,319,"tropical",Nc],["Johannesburg",28.05,-26.2,344,"modern",_0],["Kinshasa",15.32,-4.32,321,"tropical",yr],["Dakar",-16.41,15.11,241,"coastal",yr],["Dubai",55.27,25.2,392,"modern",eb],["Mumbai",72.88,19.08,311,"coastal",i=>{Se(i,5,-5,18,sn),Xv(i,-2,4,14,$o)}],["Tokyo",140.65,36.12,196,"modern",jv],["Shanghai",121.47,31.23,325,"modern",Zv],["Beijing",116.4,39.91,329,"old",i=>qv(i,11616817)],["Seoul",126.98,37.57,273,"modern",i=>{Se(i,5,-4,19,sn),Ra(i,-4,1,29,Ls)}],["Singapore",102.92,.85,158,"tropical",tb],["Kuala Lumpur",101.69,3.14,170,"tropical",Qv],["Jakarta",106.85,-6.21,251,"tropical",i=>{i(0,0,4,13,13,2,Ja),i(0,0,6,7,7,4,se),i(0,0,10,2,2,14,Ze),i(0,0,24,2,2,3,po)}],["Manila",120.98,14.6,287,"coastal",yr],["Perth",115.86,-31.95,248,"coastal",yr],["Melbourne",144.96,-37.37,278,"modern",Nc],["Auckland",175.61,-36.85,241,"coastal",_0]];function cb(i,t){return ab.map(([e,n,s,o,r,a],c)=>{const l="city"+c,{model:f,block:h}=Z1(i);return Wv(h,r,c),a(h,c),t[l]=f,[e,l,n,s,o]})}const{sin:ts,cos:Ho,hypot:Df,PI:lb,min:fb,max:v0,floor:rl}=Math,Wh=2*lb,To=1e6,tp=[[4019052,4613505,7446448,10601155,7442843],[5125681,9855302,13211500,14533539,12618598],[8678999,11438435,13087375,15192993,12559744],[2373193,3425370,4414058,7571608,5467010],[4340040,7492967,10188929,12622743,6641767]];function b0(i,t,e,n,s=!1){const o=jn(22346+e),r=tp[e],a=t(i,s?17:10,(c,l)=>{const f=l+2.6*ts(c*.061+l*.1)+1.9*Ho(c*.12-l*.23);if(e===1&&((c-4)/21)**2+((l+21)/10)**2<1)return 11949881;const h=2.14+1.03*ts(f*.17)+.83*ts(f*.42)+o()*.9;return r[Go(rl(h),0,4)]});if(n)for(const c of[.645,.685,.722,.791,.819,.86]){const l=rl(c*133);for(let f=0;f<l;f++){if(o()<.044)continue;const h=f*Wh/l,u=Ho(h)*c,d=ts(h)*c;a.box(u*.95-d*.18,.21*u+.13*d,d*.94+u*.16,.05,.014,.049,o()<.58?r[3]:r[2],-h)}}return a}function hb(i,t){const e=[14371865,16019744,16749100,16757817,16764500,16769684,16773042],n=jn(81402);return t(i,34,(o,r,a,c,l)=>{const h=3.6+(ts(16*a+4*Ho(6*l))+Ho(22*c+3*ts(9*a))+ts(18*l+c*15))*.8+n()*2.8-1.4;return e[Go(rl(h),0,6)]})}class ub{rng=jn(701039);worlds=[];unique=[];next=0;constructor(t,e){this.sun=t.add(hb(t,e),{name:"Sun",size:1392.7*To,scale:1392.7*To,goal:!0,hidden:!0,radius:474*To,gain:1.42}),this.pool=tp.map((n,s)=>b0(t,e,s,s===2||s===4)),this.giants=[["Neptune",49.24,3],["Uranus",50.72,0],["Saturn",116.46,2],["Jupiter",139.82,1]].map(([n,s,o])=>({name:n,d:s*To,m:b0(t,e,o,o===2,!0)}))}orbit(t){const e=t.player,n=e.d,s=this.rng,r=this.giants.find(_=>!_.out&&n>.7*_.d);r&&(r.out=!0);const a=rl(s()*this.pool.length),c=r?.d??n*(.58+.46*s()),l=r?.name??(n<125*To?["Ice Giant","Gas Giant","Ringed Planet","Blue Giant","Dust Rings"]:["Ice Cloud","Ember Cloud","Stellar Halo","Cold Nebula","Dust Rings"])[a],f=r?.m??this.pool[a],u=(Df(e.vx,e.vz)>.3?Math.atan2(e.vx,e.vz):Wh*s())+(s()-.5)*1.35,d=(s()-.5)*(r?2:4.4),m=e.x+(8.6*ts(u)+d*Ho(u))*n,g=e.z+(8.6*Ho(u)-d*ts(u))*n,x=(.34+s()*.57)*n,p=t.add(f,{name:l,x:m,z:g,size:c,scale:c,y:(s()-.5)*c*.33,ry:Wh*s(),radius:.32*c,gain:r?5.8:3.8,outer:!0,age:0,vx:-ts(u)*x,vz:-Ho(u)*x});r&&this.unique.push(p),this.worlds.push(p)}step(t,e){const n=t.player,s=n.d,o=this.sun,r=t.t-t.eclipse;this.start===void 0&&(this.start=t.t,o.x=n.x+o.size*2.6,o.z=n.z-o.size*1.3);const a=Df(n.x-o.x,n.z-o.z),c=1.87*s+v0(0,o.size-s)*1.32;if(s>90*To&&a>c){const f=(n.x-o.x)/a,h=(n.z-o.z)/a,u=v0(0,n.vx*f+n.vz*h)*s,d=fb(a-c,e*(u+.86*(a-c)));o.x+=f*d,o.z+=h*d}if(o.hidden=s<90*To,o.ry=.079*r,r<.75)return;const l=new Set;for(let f=this.worlds.length-1;f>=0;f--){const h=this.worlds[f];h.age+=e,h.x+=h.vx*e,h.z+=h.vz*e,h.ry+=.085*e,(h.dead||Df(h.x-n.x,h.z-n.z)>13*s)&&(this.worlds.splice(f,1),this.unique.includes(h)||l.add(h))}t.retire(l),this.next<=r&&s<o.size&&this.worlds.length<15&&(this.next=r+.43+this.rng()*.46,this.orbit(t))}}const Di=Math.PI*2,ge=1e3;function Al(i,t,e,n=!1){const s=i.model(),o=1/(2*t+1);for(let r=-t;r<=t;r++)for(let a=-t;a<=t;a++)for(let c=-t;c<=t;c++){const l=r*r+a*a+c*c;if(l>t*t||l+2*Math.max(Math.abs(r),Math.abs(a),Math.abs(c))+1<=t*t)continue;const f=Math.sqrt(l),h=r/f,u=a/f,d=c/f,m=Math.asin(.8*u-.6*d)*360/Di,g=Math.atan2(h,.8*d+.6*u)*360/Di;if(s.box(r*o,a*o,c*o,o,o,o,e(g,m,h,u,d)),!n||Math.abs(m)>58)continue;const x=m+Math.sin(g*.09+m*.08)*9+Math.sin(g*.23+m*.27)*2;if(Math.cos(x*.36)+.48*Math.sin(g*.19+m*.12)+i.random()*.34<1.31)continue;const p=.518,_=o*1.14;s.box(h*p,u*p,d*p,_,_*.87,_,16056319)}return s}function db(i){return Al(i,29,(t,e)=>{const n=(t+467)%360-180,s=i.random();return Ge(n,e)?el(n,e,s<.47):Math.abs(e)>74?13957119:Ge(n+3.6,e)||Ge(n-3.6,e)||Ge(n,e+3.6)||Ge(n,e-3.6)?s<.5?3268307:3592928:s<.3?1807082:s<.8?1539560:1993687},!0)}function Io(i,t,e,n=!1){const s=[];for(let o=0;o<16;o++){const r=i.random()*Di,a=i.random()*2-1,c=Math.sqrt(1-a*a);s.push([Math.cos(r)*c,a,Math.sin(r)*c,.9+i.random()*.095])}return Al(i,t,(o,r,a,c,l)=>{if(n){const h=Math.sin(r*.25+Math.sin(o*.04))+Math.sin(r*.08+a);return e[Math.min(3,Math.floor(2+h*.84+i.random()*.3))]}let f=2;for(const[h,u,d,m]of s){const g=a*h+c*u+l*d;if(g>m){f=g>m+.02?0:1;break}}return e[f+(i.random()>.47?1:0)]})}function M0(i,t){const e=i.model();e.box(0,0,0,1.08,.053,.048,12831200);for(const n of[-1,1]){const s=n*.365;e.box(s,0,0,.375,.07,.41,16173143);for(let o=-1;o<=1;o++)for(let r=-1;r<=1;r++)e.box(s+.114*o,.042,r*.127,.105,.035,.114,[5659594,3297709,4164061][o+1])}if(e.box(0,0,0,.272,.22,.25,16771003).box(0,.128,0,.2,.05,.18,15045938).box(.02,.16,0,.04,.29,.04,13757951).box(.02,.3,0,.085,.07,.085,16733277),t){e.box(0,0,0,.14,.14,.87,14410474).box(0,0,.26,.36,.125,.139,16777215).box(0,0,-.26,.71,.08,.06,16777215).box(0,0,-.43,.25,.21,.173,16169560);for(const n of[-1,1])e.box(n*.298,0,-.285,.153,.11,.203,7176937)}else e.box(0,0,.2,.1,.1,.26,6780052).box(0,0,.29,.26,.26,.08,16777215).box(0,0,.337,.103,.1,.05,7915263);return e}function pb(i,t){const e=i.model(),[n,s,o]=[[13041663,4775679,4881402],[16769942,16683366,16076683],[15454463,12943103,7952613]][t];e.box(.16,0,0,.5,.4,.47,s).box(.31,.028,0,.35,.366,.38,n).box(.36,.175,.04,.11,.163,.126,16777215);for(let r=0;r<13;r++){const a=i.random()*.4-.2,c=i.random()*.37-.18,l=.075+i.random()*.064,f=.36+i.random()*.66;e.box(.19-f/2,c,a,f,l,l,r%3===0?n:s).box(.092-f,c,a,.18,l*.8,l*.8,o).box(-.14-f,c,a,.09,l*.7,l*.7,o)}return e}function mb(i){i.setup({ground:null,pace:()=>i.earth?.dead?1.92:2.74,start:[7700*ge,0]}),i.earth=i.add(db(i),{name:"Earth",size:12742*ge,scale:12742*ge,radius:3400*ge,gain:1.55,earth:!0,y:1300*ge,epoch:0,update(f,h){f.ry=.12*(h-f.epoch)}});function t(f,h,u,d,m,g,x=1,p=u,_=!1){const v=i.add(f,{x:d*ge*Math.cos(m),z:d*ge*Math.sin(m),size:u*ge,scale:p*ge,name:h,gain:x*.42,radius:.23*u*ge,update(b,y){const M=m+y*g;b.x=d*ge*Math.cos(M),b.z=d*ge*Math.sin(M),b.y=(.12+.058*Math.sin(m+y*.8))*u*ge,b.ry=_?m+y*.14:-M-(g>0?1:-1)*Math.PI/2}});v.update(v,0)}const e=[M0(i,!1),M0(i,!0)],n=[0,1,2].map(f=>pb(i,f)),s=[];for(let f=0;f<6;f++){const h=i.model();for(let u=0;u<16;u++){const d=.203+i.random()*.3;h.box(i.random()*.56-.28,i.random()*.45-.22,i.random()*.53-.265,d,d,d,[8745884,5524857,11119826,12693195,9995186][u%5])}s.push(h)}for(let f=0;f<25;f++){const h=f%3===0;t(h?e[f%2]:s[f%6],h?f%2?"Space Station":"Satellite":"Asteroid",h?1850:1160+i.random()*820,9350+i.random()*750,(f+.3)/25*Di,.044,1.3,void 0,!h)}for(let f=0;f<28;f++){const h=f%4===0;t(h?n[f%3]:s[f%6],h?"Ice Comet":"Asteroid",1820+i.random()*1150,13850+Math.cos(f*2.4)*950,f/28*Di,-.026,1.3,void 0,!h)}const o=[7631752,9670046,13025477,15262940],r=[8436177,9947112,12903411,15203327],a=[["Moon",3475,o],["Callisto",4821,[7625559,9529437,11241843,13609868]],["Triton",2707,r],["Europa",3122,[12028264,13937805,16767145,16772554],!0],["Mercury",4879,o],["Pluto",2377,[10056582,12353666,14987166,16768198]],["Titan",5150,[12998679,15694367,16757043,16762459],!0],["Io",3643,[12675115,14847540,15910481,16772243]],["Ganymede",5268,r]];for(let f=0;f<a.length;f++){const[h,u,d,m]=a[f],g=f/a.length*Di+2.62;t(Io(i,9,d,m),h,u,19300,g,.012,1.85,u,!0),t(n[f%3],"Comet",3640+i.random()*980,20100,g+.32,.012,1.65)}const c=Al(i,14,(f,h,u,d,m)=>Math.abs(h)>71?16576984:Math.sin(9*u+d)+Math.cos(8*m+d*2)>1.08?11289650:i.random()<.55?16746070:15099963),l=Io(i,17,[13324562,15497239,16758053,16768899],!0);t(c,"Mars",6779,27800,3.78,-.009,2.15,6779,!0),t(l,"Venus",11040,28600,.63,-.009,1.8,12104,!0);for(let f=0;f<16;f++){if([1,2,3,9,10,11].includes(f))continue;const h=5500+i.random()*2360;t(n[f%3],"Great Comet",h,28300,Di*f/16,-.009,1.6,h*.86)}i.explore=new vb(i)}const Dr=24e3*ge;function y0(i,t){const e=i.model(),n=1/9,s=i.random()*Di;for(let o=-4;o<=4;o++)for(let r=-4;r<=4;r++){const a=16.5-o*o-r*r*1.19+4*i.random()-1.8;if(a<=0)continue;const c=Math.floor(Math.sqrt(a)*.73),l=Math.round(.24*o+.6*Math.sin(r+s)),h=Math.abs(r*.8-o*.37+Math.sin(s+o))<.8?t[3]:t[Math.floor(i.random()*3)];e.box(o*n,l*n,r*n,n,(1+c*2)*n,n,h)}return e}function S0(i,t){const e=i.model(),n=t?[14994358,12030857,8678263]:[14017509,9876671,6389140];e.box(0,0,0,.51,.39,.41,n[1]).box(.08,.01,0,.41,.31,.46,n[0]).box(.23,0,0,.24,.24,.28,n[0]).box(0,.2,0,.17,.09,.24,n[0]);for(let s=0;s<12;s++){const o=i.random()*.33-.165,r=i.random()*.35-.175,a=.046+i.random()*.081,c=.33+.69*i.random();e.box(-c/2,o,r,c,a,a,n[s%2]).box(-c-.119,o,r,.23,a*.76,a*.76,n[2]).box(-c-.32-i.random()*.19,o,r,.09,a*.65,a*.65,n[1])}return e}function xb(i,t,e){const n=i.model(),s=1/9;for(let o=-4;o<=4;o++)for(let r=-4;r<=4;r++){const a=16-o*o-r*r;if(a<0)continue;const c=Math.floor(Math.sqrt(a)),l=o*s,f=r*s;let h=1/0,u;for(const d of t.parts){const m=(l-d.x)**2+(c*s-d.y)**2+(f-d.z)**2;m<h&&(h=m,u=d.color)}n.box(l,0,f,s,(2*c+1)*s,s,u)}if(e)for(let o=0;o<20;o++){const r=o*Di/20,a=Math.cos(r)*.689,c=Math.sin(r)*.689;n.box(a,.35*a+.39*c,c,.164,.079,.164,12363416)}return n}function gb(i){const t={model:()=>i.model(),random:jn(82168)},e=[[6446183,7692906,9928570,11898995],[5657960,7630720,9801369,11381163],[5727090,8031646,9872813,11847625],[7692119,9728357,11373429,6707540]].flatMap(r=>[y0(t,r),y0(t,r)]);for(const[r,a]of e.entries()){a.farAt=(8150+r*490)*ge;const c=a.parts[0].color;a.far=i.model().box(0,0,0,.68,.49,.63,c).box(.027,0,0,.44,.71,.47,a.parts[12].color).box(0,-.02,0,.42,.39,.81,a.parts[23].color).box(-.29,-.06,.07,.33,.36,.39,a.parts[7].color).box(.29,.053,0,.26,.34,.37,a.parts[35].color)}const n=Io(t,8,[7758709,10059915,12295825,13809313],!0),s=1/17;for(let r=-14;r<=14;r++)for(let a=-14;a<=14;a++){const c=Math.hypot(r,a);c<10.4||c>14.2||c>12&&c<13||t.random()<.14||n.box(r*s,Math.round(.35*r+.39*a)*s,a*s,s,s,s,c<12?12428696:8878214)}const o={rocks:e,comets:[S0(t,!1),S0(t,!0)],worlds:[["Ringed World",n],["Frost Moon",Io(t,7,[6125709,9085619,11453898,13491937])],["Basalt Moon",Io(t,7,[5261654,6904161,9601927,10852244])],["Cloud Planet",Io(t,8,[4547701,6325897,9546148,12044210],!0)],["Ochre Moon",Io(t,7,[8474435,10906193,12947047,14069379])]]};for(const[,r]of o.worlds)r.far=xb(i,r,r===n);for(const r of o.comets){r.farAt=17100*ge,r.far=i.model();for(const a of r.parts.slice(0,12))r.far.box(a.x,a.y,a.z,a.a,a.b,a.c,a.color)}return o}function E0(i,t){const e=i.angle+t*i.speed;i.x=i.cx+Math.cos(e)*i.orbit,i.z=i.cz+Math.sin(e)*i.orbit,i.y=i.size*(.13+.074*Math.sin(e+t*.27)),i.ry=i.comet?-e-Math.PI/2:i.angle+t*i.spin}function _b(i,t,e,n,s){const o=Math.imul(e,2146121005)^Math.imul(n,2221713035)^335852785,r=jn(o^o>>>16),a=[],c=M=>M[Math.floor(r()*M.length)];let l=0;function f(M,T,A,S,E,w,P,U=!1){const B=1<<l++,H=r()*Di,L=(U?.19:.031)*(.73+r()*.59),N=(r()-.5)*(A>4200?.23:.84);if(s&B||Math.hypot(M,T)<33200+w+.46*A)return;S.far&&S.farAt===1/0&&(S={...S,farAt:2.28*A*ge});const I=i.add(S,{name:E,size:A*ge,scale:A*ge,gain:P,radius:.23*A*ge,cx:M*ge,cz:T*ge,orbit:w*ge,angle:H,speed:L,spin:N,bit:B,comet:U,update:E0});E0(I,i.t),a.push(I)}const h=(e+.5)*Dr/ge,u=(n+.5)*Dr/ge,d=r()*Di,m=Math.cos(d),g=Math.sin(d),x=h+4200*(r()-.5),p=u+4200*(r()-.5);if(r()<.76){const[M,T]=c(t.worlds);f(x,p,3700+r()*5170,T,M,385,.86)}else f(x,p,4780+r()*2940,c(t.comets),"Great Comet",2420,.72,!0);const _=5+Math.floor(r()*4);for(let M=0;M<_;M++){const T=d+M*(2.74+r()*1.34)/(_-1),A=7070+r()*3400,S=850+r()*(M%3===0?2400:1080);f(h+Math.cos(T)*A,u+Math.sin(T)*A,S,c(t.rocks),"Meteorite",320+r()*530,.64)}const v=8650+r()*1330;f(h+g*v,u-m*v,2250+r()*2830,c(t.comets),"Ice Comet",1740,.77,!0);const[b,y]=c(t.worlds.slice(1));return f(h+g*5010+m*7680,u-m*5010+g*7680,2160+r()*1890,y,b,518,.81),f(h+g*5750-m*7750,u-m*5750-g*7750,1260+r()*750,c(t.rocks),"Iron Asteroid",680,.69),{i:e,j:n,members:a}}class vb{cells=new Map;eaten=new Map;pull=0;constructor(t){this.models=gb(t),this.solar=new ub(t,Al)}step(t,e){const n=t.player,s=t.earth;if(s.dead){!this.cleared&&t.t-t.eclipse>=1.65&&(t.retire(new Set(t.entities.filter(f=>!f.earth&&!f.goal&&!f.outer))),this.cells.clear(),this.eaten.clear(),this.cleared=!0),this.solar.step(t,e);return}if(n.d>=s.size&&!s.dead){const f=n.x-s.x,h=n.z-s.z,u=Math.hypot(f,h);if(this.pull||u>4*n.d||Math.abs(h)>3*n.d){this.pull=Math.min(1,this.pull+e*.79);const d=Math.max(.35,1.5-1.4*Math.max(0,n.d/s.size-1.32))*n.d;if(u>d){const m=u-d,g=Math.max(0,(n.vx*f+n.vz*h)/u)*n.d,x=Math.min(m,e*this.pull*(g+1.36*m))/u;s.x+=f*x,s.z+=h*x}}}const o=Math.floor(n.x/Dr),r=Math.floor(n.z/Dr),a=Math.min(7,Math.ceil((n.d*9+5e6)/Dr)),c=Math.min(5,Math.ceil((n.d*5+5e6)/Dr));if(o===this.i&&r===this.j&&a===this.rx&&c===this.rz)return;this.i=o,this.j=r,this.rx=a,this.rz=c;const l=new Set;for(const[f,h]of this.cells){if(Math.abs(o-h.i)<=a&&Math.abs(r-h.j)<=c)continue;let u=this.eaten.get(f)||0;for(const d of h.members)d.dead&&(u|=d.bit),l.add(d);u&&this.eaten.set(f,u),this.cells.delete(f)}t.retire(l);for(let f=o-a;f<=o+a;f++)for(let h=r-c;h<=r+c;h++){const u=f+","+h;this.cells.has(u)||this.cells.set(u,_b(t,this.models,f,h,this.eaten.get(u)||0))}}}const dt=1e3,Es=Math.PI*2,ep=[[-2600,-485],[-1650,-303],[-1400,-178],[-1110,-185],[-975,-143],[-780,-176],[-633,-164],[-507,-158],[-320,-171],[-268,-120],[-143,-96],[-93,-55],[-62,-50],[-35,-51],[-34,-37],[-22,-29],[-16,-24],[-10,-13],[-8,-10],[-5,-7],[-1,-7.7],[4,-7.3],[12,-7.6],[20,-8.1],[26,-4.7],[33,-8],[40,-10],[49,-1],[60,.5],[74,12],[88,19],[93,33],[105,50],[116,52],[128,43],[144,40],[192,73],[241,120],[304,148],[360,151],[378,222],[391,265],[428,326],[434,349],[464,364],[476,367],[512,424],[569,456],[665,496],[802,640],[2500,1430]],al=[[-33,4,6],[-29,-1,12],[-23,-2,8],[-19,-.3,6.4],[-17,.9,1.4],[-13,-1,4],[-11,-2,6],[-9,-2.6,8],[-6.5,-5,8.4],[-5.5,-9,8],[-4.7,-7,8],[-4.2,-.6,8.7],[-3.5,1.7,9],[-2.1,2.4,8.7],[-.3,2.2,9.6],[2,2.7,8.3],[6,2.2,10],[10,1.8,12],[15,3.3,17],[21,9,22],[27,15,27],[31,21,28],[33,24,31],[35,26,34],[37,32,37],[40,36,39],[44,37,38]];function kr(i,t,e=1){let n=1;for(;n<i.length-1&&i[n][0]<t;)n++;const s=i[n-1],o=i[n];return s[e]+(o[e]-s[e])*(t-s[0])/(o[0]-s[0])}function js(i,t){return i<kr(ep,t)||t>=-33&&t<=44&&i>kr(al,t)&&i<kr(al,t,2)}function bb(i){const t=new Map;function e(s,o){const r=Math.max(Math.abs(s),Math.abs(o)),a=r<48?12:r<192?48:96,c=Math.floor(s/a)*a,l=Math.floor(o/a)*a,f=a+":"+c+":"+l;return t.has(f)||t.set(f,{x:c+a*.5,z:l+a*.5,size:a,m:i.model(),rows:new Map,runs:[],children:[]}),t.get(f)}let n=-2304;for(;n<2300;){const s=Math.min(Math.abs(n)>440?19:Math.abs(n)>95?5:Math.abs(n)>33?1.4:.38,(Math.floor(n/12)+1)*12-n),o=kr(ep,n),r=Math.max(.84,Math.abs(n)*.072);let a=o-r*4;const c=(u,d,m)=>{if(!(u<=a))for(;a<u;){const g=e(a+1e-5,n+s*.5),x=Math.min(u,g.x+g.size/2),p=a+":"+x+":"+d;let _=g.rows.get(p);!_||Math.abs(_.z+_.h-n)>1e-4?(_={l:a,end:x,c:d,top:m,z:n,h:s},g.runs.push(_),g.rows.set(p,_)):_.h+=s,a=x}};c(o-r,1879516,-.055),c(o-r*.28,3723748,-.045),c(o,9169118,-.026),c(o+.22*r,16767885,-.007);const l=9554275;if(n>=-33&&n<=44){const u=kr(al,n),d=kr(al,n,2);u>a&&(c(u-.14,l,0),c(u,16768407,-.012),c(u+.21,7989214,-.031)),c(d-.31,1946838,-.041),c(d,7857625,-.033),c(d+.16,16768141,-.011)}const f=6*Math.sin(n*.037)+Math.sin(n*.115)*2,h=112+.54*n+f;c(Math.max(o+31+f,h-68),l,0),c(h-22,7254873,0),c(h+55,11980896,0),c(h+121,7976797,0),c(h+204,5347686,0),c(h+332,n>0?13814135:10012522,0),c(h+620+f*5,n>-175?16171893:10601843,0),c(2600,n>0?15246173:11976295,0),n+=s}for(const s of t.values()){for(const{l:o,end:r,c:a,top:c,z:l,h:f}of s.runs)s.m.box(((r+o)/2-s.x)*dt,(c-.21)*dt/2,(l+f/2-s.z)*dt,(r-o)*dt,(c+.21)*dt,f*dt,a);s.rows.clear()}for(const s of[[[-2,.5],[-2,9],[-1,15],[6,23],[19,33],[31,45],[44,59],[53,86],[60,122],[104,210],[173,321],[372,425]],[[-2,14],[4,28],[10,35],[19,42],[31,47],[36,51],[46,52],[54,54]],[[25,37],[29,40],[34,42],[39,41],[44,43],[47,50]],[[29,40],[29,46],[33,53],[38,56],[45,56],[49,54]],[[25,38],[23,42],[27,45],[33,45],[37,46],[42,48],[47,50]],[[44,59],[41,33],[27,13],[14,2],[14,-5],[11,-12],[16,-24],[24,-41],[43,-66],[86,-91]],[[14,-4],[34,-10],[53,6],[95,10],[126,13],[198,78],[239,109],[317,284],[372,425],[485,558]],[[86,-91],[66,-158],[17,-233],[3,-295],[18,-402],[6,-526],[-19,-853]],[[86,-91],[161,-115],[184,-156],[245,-201],[411,-233],[622,-270],[886,-350]]])for(let o=1;o<s.length;o++){const[r,a]=s[o-1],c=s[o][0]-r,l=s[o][1]-a,f=Math.hypot(c,l),h=Math.ceil(f/7);for(let u=0;u<h;u++){const d=r+(u+.5)*c/h,m=a+(u+.5)*l/h,g=e(d,m),x=-Math.atan2(l,c),p=Math.min(3,.24+.009*Math.hypot(d,m));js(d,m)||(g.m.box((d-g.x)*dt,3,(m-g.z)*dt,(f/h+p*.16)*dt,6,p*dt,16309651,x),g.m.box((d-g.x)*dt,8,(m-g.z)*dt,(f/h+p*.08)*dt,5,p*.55*dt,10852745,x))}}return{parent(s,o,r){e(o,r).children.push(s)},finish(){for(const s of t.values()){if(!s.m.parts.length)continue;const o=Math.max(s.size*1.24*dt,...s.children.map(a=>a.size)),r=s.x>310+s.z*.46?"Desert":s.x<56?"Coastline":"Countryside";i.add(s.m,{terrain:"land",x:s.x*dt,z:s.z*dt,size:o,gain:.13,name:r,radius:.2*o,children:s.children})}}}}function cl(i,t,e,n,s,o,r,a="Jetliner"){const c=i.random()*.22+.29,l=i.random()*Es,f=Math.cos(o),h=Math.sin(o);return i.add(t,{name:a,x:e*dt,z:n*dt,size:s*dt,scale:s*dt,min:s*.17*dt,gain:.66,radius:s*.28*dt,update(u,d){const m=l+d*c,g=r*Math.cos(m),x=r*.37*Math.sin(m);u.x=(e+g*f-x*h)*dt,u.z=(n+g*h+x*f)*dt,u.y=(.57+.11*Math.sin(m*1.7))*s*dt,u.ry=-o-Math.atan2(.37*Math.cos(m),-Math.sin(m))}})}function Xh(i,t,e,n,s,o){return(r,a)=>{const c=n+a*o;r.x=(i+Math.cos(c)*s)*dt,r.z=(t+Math.sin(c)*s)*dt,r.ry=-c-Math.sign(o)*Math.PI/2,r.y=.009*e*dt*Math.sin(1.2*a+n)}}function np(i,t,e,n){const s=i.model();s.box(0,0,0,.9,.008,.046,8513011).box(-.16,.002,.068,.37,.009,.069,5032680),i.random()<.3&&s.box(.28,0,-.089,.11,.011,.115,12255231),i.add(s,{x:t*dt,z:e*dt,scale:n*dt,y:-.023*dt,min:n*.19*dt,max:n*12*dt,name:"Whitecap",size:n*.22*dt,gain:.03})}function ip(i,t=yl(i),e=0){const n=[];let s=1.2;i.add(i.model(),{update(o,r,a,c){if(c<e||r<s||!i.started)return;s=r+1.15;const{x:l,z:f,vx:h,vz:u}=i.player;let d=0;for(const E of i.food)if(!(E.dead||E.hidden||E.size<.43*c||E.size>c||E.min>c||E.max<c)&&(E.x-l)**2+(E.z-f)**2<(3.9*c)**2&&++d>=4)return;let m=n.find(E=>E.dead||Math.hypot(E.x-l,E.z-f)>13*c);if(!m&&n.length>=7)return;const g=Math.hypot(h,u)>.3?Math.atan2(u,h)+(i.random()-.5)*.85:i.random()*Es,x=Math.cos(g),p=Math.sin(g),_=6.6+1.5*Math.abs(x),v=1.15*(i.random()-.5)*2,b=l+(_*x-v*p)*c,y=f+(_*p+v*x)*c,M=i.random()<.72&&i.terrain.waterAt(l,f,c)&&i.terrain.waterAt(b,y,c),T=!M&&i.random()<.24&&!n.some(E=>!E.dead&&E!==m&&E.name==="Jetliner"),A=c*(.55+i.random()*.34),S=c*(M?.41:T?1.57:.36);m||(m=i.add(t.air,{size:A,gain:.52,update(E,w,P,U){E.m===t.boat&&!i.terrain.waterAt(E.x+E.vx*1.4,E.z+E.vz*1.4,U)&&(E.vx*=-1,E.vz*=-1,E.ry+=Math.PI),E.x+=E.vx*P,E.z+=E.vz*P}}),n.push(m)),Object.assign(m,{dead:!1,name:M?"Cargo Ship":T?"Jetliner":"Cloud Bank",x:b,z:y,y:M?i.groundY:A*(T?.61:.43),scale:A,size:A,radius:.24*A,ry:Math.PI-g,vx:-x*S,vz:-p*S,m:M?t.boat:T?t.air:t.fog})}})}function sp(i,t){const e=i-t,n=Math.abs(e);if(n<11160)return e/3.1;if(n>64e3)return i;const s=3600*Math.sign(e);return s+(t+Math.sign(e)*64e3-s)*((n-11160)/52840)}const ii=i=>sp(i,-1620),Ti=i=>sp(i,51);function T0(i,t){if(Math.abs(i)<=3600)return t+i*3.1;const e=Math.sign(i);return Math.abs(i)>=64e3+e*t?i:t+e*(11160+(Math.abs(i)-3600)*52840/(60400+e*t))}function Mb(i,t){return[T0(i,-1620)/dt,T0(t,51)/dt]}function op(i,t){const e=Math.max(Math.abs(i+1620),Math.abs(t-51));return 1/3.1+(1-1/3.1)*Math.min(1,Math.max(0,(e-11160)/25e3))}function yb([i,t,e]){return[ii(i*dt),Ti(t*dt),e*dt*op(i*dt,t*dt)]}function Sb(i,t){for(const e of i.entities.slice(t)){const{x:n,z:s}=e;if(e.x=ii(n),e.z=Ti(s),e.subdivision)continue;if(e.terrain){e.regional=!0;const r=i.model();for(const c of e.m.parts){const l=n+c.x,f=s+c.z,h=ii(l-c.a*.5),u=ii(l+c.a*.5),d=Ti(f-c.c*.5),m=Ti(f+c.c*.5);r.box((h+u)/2-e.x,c.y,(d+m)/2-e.z,u-h,c.b,m-d,c.color,Math.atan2(c.sn,c.cs))}e.m=r;const a=Math.min(1,(ii(n+e.size*.5)-ii(n-e.size*.5))/e.size);e.size=Math.max(e.size*a,...e.children.map(c=>c.size)),e.radius=e.size*.2;continue}const o=op(n,s);if(e.scale*=o,e.signature||(e.size*=o),e.min*=o,e.max*=o,e.radius*=o,e.update){const r=e.update;e.update=(a,c,l,f)=>{a.x=n,a.z=s,r(a,c,l,f),a.x=ii(a.x),a.z=Ti(a.z),a.y*=o}}}t||(i.start=[ii(i.start[0]),Ti(i.start[1])])}const rp=[["Los Angeles",372,425,144],["San Diego",485,558,94],["Las Vegas",617,178,104],["Phoenix",934,466,152],["Portland",-19,-853,143],["Boise",519,-630,127],["Salt Lake City",886,-350,138]];function ap(i,t=!1){const e=i.entities.length,n=yl(i),s=i.random;t||i.setup({start:[5140,-230],ground:3506085,groundY:-.096*dt});const o=bb(i),r=[];function a(l,f,h,u,d,m=0,g=1,x){if(r.push([h,u,d]),t&&!(Math.abs(ii(h*dt))>2450||Ti(u*dt)>4050||Ti(u*dt)<-3900))return;const p=i.add(n[f],{name:l,x:h*dt,z:u*dt,ry:m,size:d*dt,scale:d*1.03*dt,gain:g*.52,update:x,min:d>10?d*.19*dt:0});return!x&&!js(h,u)&&o.parent(p,h,u),p}t||i.add(kh(i,!0),{name:"Golden Gate Bridge",x:-6038,z:-5188,size:1210,scale:3.1,ry:.43,radius:730,signature:!0}),a("San Francisco","sf",-2.62,.22,9.3,0,1.6),a("Bay Bridge","bridge",5.37,-2.18,5.85,.12,1.25),a("Alcatraz","caisson",-.26,-6.14,1.48,.31),a("Angel Island","island",-.43,-9.47,3.1),a("Treasure Island","caisson",4.89,-5.51,2.27,.34),a("Yerba Buena","lighthouse",4.82,-3.82,1.18),a("Port of Oakland","town",9.71,-2.65,2.43,.2),a("Alameda","town",10.78,1.05,4.1,.2),a("Oakland","metro",14.01,-3.05,6.14,.18),a("Berkeley","metro",11,-9,5.3),a("Sausalito","town",-4.86,-10.2,2.68,.25),a("Point Bonita","lighthouse",-10.27,-7.06,1.85),a("Marin Headlands","forest",-8.88,-10.79,4.5),a("Twin Peaks","forest",-5.1,5.46,2.31),a("Candlestick Point","town",1,5.28,2.38),a("Daly City","town",-3.83,8.8,4.5),a("Mount Tamalpais","mountain",-15.79,-21,9),a("Half Moon Bay","lighthouse",-9.1,34,6.3),a("Napa Valley","vineyard",15,-61,19),a("Point Reyes","forest",-40,-42.2,14.2);for(const l of Q1(i,n))a(...l).destination=!0;Cv(i,n,a,js,r,Mb,yb);const c=[["Richmond",6,-16,4.8],["San Rafael",-6,-23,7.1],["Vallejo",14,-38,8.3],["Santa Rosa",-26,-73,18],["Concord",34,-21,9],["San Leandro",17,5,5],["Santa Cruz",21,87,17],["Monterey",53,130,25],["Modesto",126,13,31],["Sacramento",86,-91,44],["Fresno",239,109,60],["Reno",247,-201,56],["Redding",3,-295,56]];for(const[l,f,h,u]of c)a(l,"metro",f,h,u,.11,1.6);for(const[l,f,h,u]of rp)a(l,"metro",f,h,u,.11,1.6).destination=!0;for(const[l,f,h,u,d]of[[5.5,-.12,1.65,1.3,4],[2.3,-6.93,1.09,1.17,3],[5.62,4.28,2.076,1.66,5],[5.84,-10.64,1.566,1.35,3],[-1.96,-5.32,.53,.88,1]])for(let m=0;m<d;m++){const g=Es*(m+.3)/d;a(m?"Bay Ferry":"Sailboat",m?"liner":"sail",l+Math.cos(g)*h,f+Math.sin(g)*h,u,0,1.2,Xh(l,f,u,g,h,.27))}t||cl(i,n.air,4,2,1.89,1.1,8.4);for(let l=0;l<2800;l++){const f=6.7*Math.pow(152,s()),h=s()*Es,u=4.4+f*Math.cos(h),d=-2.41+f*Math.sin(h),m=Math.min(169,Math.max(1.3,f*(.085+.206*s())));if(js(u,d)&&l%3===0&&np(i,u,d,m*.57),r.some(([x,p,_])=>(u-x)**2+(d-p)**2<((_+m)*.575)**2))continue;const g=s();if(js(u,d)){const x=g<.22&&m>8||!js(u+m*.82,d)||!js(u,d+m*.82)||!js(u,d-m*.82),p=x?"fog":g<.45?"sail":g<.74?"liner":"boat",_={fog:"Fog Bank",sail:"Sailboat",liner:"Ocean Liner",boat:"Cargo Ship"}[p],v=a(_,p,u,d,m,0,1,Xh(u,d,m,h,m*.37,.16));x&&v&&(v.update=(b,y)=>{b.x=(u+m*.29*Math.cos(y*.21+h))*dt,b.y=m*.37*dt})}else{if(Wa(ii(u*dt),Ti(d*dt),m*dt*.4))continue;u>322+d*.43&&d>-190?a("Desert Mesa","mesa",u,d,m,h):u>177+d*.48&&u<305+d*.42||d<-225||g<.17&&m>10?a("Mountain Range","mountain",u,d,m,h):g<.52||Wa(ii(u*dt),Ti(d*dt),12e3)?a("Redwood Grove","forest",u,d,m,h):g<.79?a("Farmland","vineyard",u,d,m,.12):a("Town","town",u,d,m,.12)}}for(let l=0;l<10;l++){const f=s()*Es,h=9*Math.pow(104,s());cl(i,l%2?n.jet:n.air,Math.cos(f)*h,Math.sin(f)*h,h*.107,f+Math.PI*.45,h*.58)}o.finish(),Sb(i,e),ip(i,n,t?160:0)}const Eb=[["Alaska",-149,64],["Yukon",-132,64],["British Columbia",-124,54],["Alberta",-114,54],["Great Plains",-102,45],["Great Lakes",-87,46],["Canadian Arctic",-96,69],["Quebec",-70,55],["Hudson Bay",-95,57],["Greenland",-43,74],["Cascades",-122,45],["California",-120,37],["Mojave Desert",-115,35],["Rocky Mountains",-110,42],["Texas",-98,32],["Appalachia",-84,36],["New England",-73,42],["Caribbean",-77,20],["Mexico",-102,22],["Central America",-85,14],["Andes",-74,-12],["Amazon Basin",-59,-5],["Brazil",-45,-15],["Patagonia",-69,-45],["Pampas",-60,-31],["Colombia",-73,5],["Iceland",-19,65],["British Isles",-3,54],["Iberia",-4,40],["Alps",10,47],["Baltic",23,54],["Scandinavia",18,65],["Balkans",23,43],["Anatolia",35,39],["Ukraine",34,49],["Sahara",4,25],["Nile Valley",29,25],["Sahel",10,13],["West Africa",-5,11],["Congo Basin",20,-4],["Horn of Africa",39,6],["Kalahari",24,-24],["Madagascar",47,-19],["Arabia",46,22],["Iranian Plateau",56,33],["Central Asia",66,47],["India",79,20],["Himalayas",83,31],["Tibetan Plateau",94,34],["Yangtze Basin",113,30],["Gobi Desert",104,45],["East China",118,39],["Southeast Asia",103,16],["Indonesia",114,-1],["Japan",139,37],["Ural Mountains",49,61],["Siberia",94,63],["Far East",141,59],["Chukotka",164,66],["New Guinea",143,-6],["Outback",129,-23],["Australia",146,-29],["New Zealand",172,-42],["West Antarctica",-132,-75],["Antarctic Ice",-81,-74],["Antarctica",-36,-74],["Antarctic Ice",12,-74],["Antarctic Ice",62,-74],["East Antarctica",109,-74],["Antarctic Ice",156,-74]],Tb=[["Chichén Itzá","pyramid",-89,21,313],["Eiffel Tower","paris",2,49,352],["Giza Pyramids","pyramid",31,30,572],["Taj Mahal","taj",78,27,528],["Sydney Opera House","opera",151,-34,492],["Miyajima Shrine","torii",133,34,317],["Mount Fuji","mountain",138.1,35.5,122],["Mount Everest","mountain",87,28,722],["Kilimanjaro","mountain",37,-3,641],["Machu Picchu","mesa",-73,-13,384],["Uluru","mesa",131,-25,486],["Mexico City","metro",-99,19,343],["Buenos Aires","metro",-58,-34,398],["Lagos","metro",3,7,454],["Bangkok","metro",101,14,332],["Hong Kong","metro",114,23,384],["Cape Town","metro",19,-33,326],["Denver","town",-105,40,244],["Vancouver","metro",-123,50,231],["Columbia River","lake",-120,46,116],["Mount Whitney","mountain",-118.05,36.2,34],["Redwood Coast","forest",-123.7,40.4,97],["Wine Country","vineyard",-122.6,39.1,106],["Central Valley","vineyard",-120.5,37,67],["Bay Area","metro",-122,37.6,126],["Santa Barbara","town",-120,34.5,119],["Great Salt Lake","lake",-113.5,41.9,70],["Mojave","mesa",-116,38.5,156]];function Ab(i){const t={...yl(i),...Mv(i)},e=i.random,n=1.5,s=ns/dt,o=ns;i.setup({start:[-123.2*o,-37.6*o],ground:3439003,groundY:-8*dt});const r=Eb.map(([h,u,d])=>({name:h,x:u,y:d,children:[],cells:[]}));function a(h,u){let d,m=1/0;for(const g of r){const x=(g.x-h)**2+(g.y-u)**2;x<m&&(m=x,d=g)}return d}const c=[],l=[];for(let h=-89.25;h<90;h+=n)for(let u=-179.25;u<180;u+=n)if(Ge(u,h)){const d=el(u,h,Math.sin(h*.77+u*.33)+e()*1.6>.72);a(u,h).cells.push([u,h,d,0]),c.push([u,h])}else Ge(u-n,h)||Ge(u+n,h)||Ge(u,h-n)||Ge(u,h+n)?a(u,h).cells.push([u,h,e()<.6?5299424:4117227,-4]):e()<.052&&Math.abs(u)<176&&Math.abs(h)<76&&np(i,u*s,-h*s,62+e()*166);for(const h of r){const u=h.cells.filter(p=>!p[3]).length;if(!u)continue;const d=i.model(),m=Math.min(2100,Math.max(196,Math.sqrt(u)*s*1.07));let g=0,x=0;for(const p of h.cells)p[3]||(g+=p[0]/u,x+=p[1]/u);for(const[p,_,v,b]of h.cells)d.box((p-g)*o,(-23+b)*dt/2,(x-_)*o,n*o+18,(23+b)*dt,n*o+18,v);i.add(d,{terrain:"land",x:g*o,z:-x*o,name:h.name,size:m*dt,children:h.children,gain:.33,radius:.312*m*dt})}function f(h,u,d,m,g,x=!1){const p=i.add(t[u],{x:d*o,z:-m*o,name:h,size:g*dt,scale:g*1.023*dt,gain:.38,destination:x,ry:u==="mountain"||u==="forest"?e()*Es:0});return a(d,m).children.push(p),l.push([d,m,g]),p}for(const h of[...Tb,...cb(i,t)])f(...h,!0);for(const[h,u,d,m,g,x,p]of[...Q1(i,t),...rp.map(([_,v,b,y])=>[_,"metro",v,b,y,.11,1.6])]){const[_,v]=G0(d*dt,m*dt),b=f(h,u,_/o,-v/o,g,!0);Object.assign(b,{ry:x,gain:p*.52,scale:g*1.03*dt,coast:{x:ii(d*dt),z:Ti(m*dt)}})}for(let h=0;h<1200;h++){const[u,d]=c[Math.floor(e()*c.length)];if(d<-56||d>73)continue;const m=Math.hypot(u+122,d-37),g=Math.min(654,Math.max(110,60+m*17))*(.61+e()*.73);if(l.some(([p,_,v])=>Math.hypot((p-u)*Math.cos((_+d)*Math.PI/360),_-d)*s<(v+g)*.63))continue;const x=e();el(u,d,!0)===16766593?f("Desert Mesa","mesa",u,d,g):x>.68?f("Mountain Range","mountain",u,d,g):x>.46?f("Metropolis","town",u,d,g):Math.abs(d)<18?f("Rainforest","jungle",u,d,g):f("Forest","forest",u,d,g)}for(let h=0;h<1750;h++){const u=e()*350-175,d=e()*132-64;if(Ge(u,d))continue;const m=Math.hypot(u+122,d-37),g=Math.max(157,Math.min(910,m*23))*(.51+e()*.58);if(l.some(([T,A,S])=>Math.hypot((T-u)*Math.cos((A+d)*Math.PI/360),A-d)*s<(g+S)*.815))continue;const x=e()*Es,p=e(),_=g*.72/s,b=Ge(u+_,d)||Ge(u-_,d)||Ge(u,d+_)||Ge(u,d-_)?"fog":p<.3?"liner":p<.72?"boat":p<.85?"sail":"fog",y={liner:"Ocean Liner",boat:"Cargo Fleet",sail:"Sailboat",fog:"Cloud Bank"}[b],M=i.add(t[b],{name:y,size:g*dt,scale:g*dt,gain:.31,update:Xh(u*s,-d*s,g,x,g*.28,.116)});b==="fog"&&(M.update=(T,A)=>{T.x=u*o+g*dt*.39*Math.sin(x+A*.34),T.z=-d*o,T.y=.48*g*dt}),l.push([u,d,g])}for(let h=0;h<17;h++){const u=e()*322-161,d=e()*123-61,m=101+e()*208;cl(i,h%2?t.air:t.jet,u*s,-d*s,m,e()*Es,m*3.4)}for(let h=0;h<2;h++)cl(i,h%2?t.jet:t.air,-122*s+e()*1740-870,-37*s+e()*1060-530,69+e()*61,e()*Es,584+e()*620);i.explore=i.globe=new Dp(i),ip(i,t)}const hi=[-1,1],je=1843756,ll=2172202,li=3554886,es=8950426,Cs=1650508,qa=3233925,no=15329496,We=16446155,mo=2376794,Qa=5870766,Rl=12379109,$a=16772522,pe=7371077,ui=4280116,Xn=10394724,rn=14852671,ro=16761937,Au=12732978;function Us(i,t){const e=i.model();function n(s,o,r,a,c,l,f){e.box(s*t,(o+c/2)*t,r*t,a*t,c*t,l*t,f)}return{model:e,b:n}}function A0(i,t){const{model:e,b:n}=Us(i,.05),s=t?pe:Cs,o=t?Xn:qa,r=t?ui:je,a=t?11038284:14391658;for(const c of hi)n(2.7*c,0,1,4.7,3,7,r),n(2.7*c,3,0,4.5,9,5,s),n(2.7*c,6,2.4,4.5,2,1.3,o),n(7*c,14,0,4,9,6,s),n(7*c,12,1,3.6,3,5,a),n(7*c,20,0,4.3,3.5,6.3,o),n(7.6*c,19,.4,3,1.4,6.1,t?rn:We);n(0,11,0,11,12,7,s),n(0,12,0,12,2,8,r),n(0,12,4.2,3,2.4,1.1,ro),n(0,22,0,7,3,6,a),n(0,24,0,11,10,10,a),n(0,27,-4,11.6,7,3,4665639);for(const c of hi)n(2.5*c,28,5,1.45,2,1,je);if(t){n(0,14,-4.4,10.6,9,4.2,ui),n(0,15,3,10,7,2.8,Xn),n(0,18,4.5,10,2,1.3,We);for(const c of hi)n(2.65*c,15,5,3.8,3,2,ui);n(0,27,5,10,4,2,mo),n(0,30,6,9,1,1,Qa),n(0,31,0,14,4,12,pe),n(0,35,0,11.6,3,10.8,Xn),n(0,37,0,4,1.6,11,rn)}else n(0,16,3.65,1.6,7,1,je),n(3,18,4,2.8,3,1,ro),n(-3.4,17,3.8,2.42,4,2,li),n(-3,20,4.82,1.5,1.25,.48,Rl),n(0,31.5,0,12,3.5,11,Cs),n(0,35,0,14,3,12,qa),n(0,32,6,11,1.34,4,je),n(0,34,5.7,3,3,1.4,ro),n(0,35,-6,11,1,1.32,We);return{body:e}}function cp(i,t,e){function n(s){const{model:o,b:r}=Us(i,t);return e(r,s?16727348:8661046,s?2247307:4168959,s),o}return{flashA:n(!0),flashB:n(!1)}}function lp(i,t,e,n){const s=Math.sign(t);i(t,0,e,4,2*n,1.37*n,ll),i(t,n*.31,e,4,1.38*n,2*n,ll),i(t+2*s,n*.5,e,1,n,n,es),i(t+2.5*s,n*.76,e,.45,.48*n,.48*n,li)}function Rb(i){const{model:t,b:e}=Us(i,.1);e(0,3,0,21,6,51,je),e(0,6,0,22,6,48,Cs),e(0,8,0,22.6,4,24,no),e(0,11,-1,20,5,32,mo),e(0,14,-2,20,3,27,Qa),e(0,15,-2,19,3,21,no),e(0,10,19.6,21,2,10,qa),e(0,10,-20,20,2,9,Cs),e(0,12,-21,18,1,2,je),e(0,18,-.5,19,1,6,je),e(0,19,-.5,3,2,4,Rl),e(0,5,25.6,22,2.6,2.7,li),e(0,7.2,25,10,3.2,2.4,je),e(0,5,-25.6,21,2.4,2.7,li),e(0,7,-25.5,6,2.4,1,rn);for(const s of hi){for(const o of[-16.3,16.3])lp(e,9*s,o,4.1);e(10*s,12,-2,1.5,4,2.1,Cs),e(11.3*s,8,0,1,1.34,21.52,qa),e(11.64*s,7.85,3,1,4.1,4.2,rn),e(11.54*s,12,8.25,2.2,1.8,3.1,je),e(7.7*s,8,24.77,4.5,2.33,2.5,$a),e(7.5*s,8,-24.77,5.5,2.2,2.25,Au),e(4*s,5,26.61,1.1,5,.78,je)}const n=cp(i,.1,(s,o,r,a)=>{s(-5.34,19,-.5,7.6,2.6,5.7,o),s(5.34,19,-.5,7.6,2.6,5.7,r),s(a?-5.5:5.5,21.65,-.5,4.3,.6,2.8,a?16760729:13235711),s(-2.4,8,26.2,2.6,1.8,.86,o),s(2.4,8,26.2,2.6,1.8,.86,r)});return{body:t,...n}}function Cb(i){const{model:t,b:e}=Us(i,.1);e(0,5,0,25,8,69,ui),e(0,11,1,29,5,65,pe),e(0,13,17,27,11,21,pe),e(0,18,29,24,4.2,12,Xn),e(0,15,28.6,26,4,13,pe),e(0,21,17,27,9,20,mo),e(0,26,17,27.4,3.4,20.5,Qa),e(0,21,27.3,1.8,10,1.21,ui),e(0,30,17.33,28.4,3,21,Xn),e(0,33.15,16.41,13,1,9,pe),e(0,13,34.52,13,6,1.77,je),e(0,8,35,30,4,2,li);for(let n=-4;n<=4;n+=2)e(n,13.6,35.6,.82,5,.67,es);e(0,15,-14.6,28,14,40.6,pe),e(0,28,-14.6,24,5,40.6,Xn),e(0,33,-14.6,18,2,40.6,Xn);for(const n of[-32,-22,-6,4])e(0,29,n,27,4,2,ui),e(0,33,n,21,2.7,2,pe);for(const n of hi){for(const s of[-24,-9,22])lp(e,13.16*n,s,6.15);e(10*n,14,34.6,5,4,2.4,$a),e(14*n,16,-15,1.1,3,38,rn),e(13.6*n,21,8,1.42,9,2,pe),e(10*n,12,-35.1,4,3,1.8,Au),e(11*n,33,25,4,3,3,ro);for(let s=0;s<3;s++)e(n*(1.6+s*2.8),35,-11-s*2.1,3,1.2,4.3,s===2?rn:We)}return{body:t}}function wb(i){const{model:t,b:e}=Us(i,.1);e(0,4,-4,33,12,57,ui);for(const n of hi){const s=15.63*n;e(s,0,-5.3,10.6,13,56,ll),e(s,3,-5.3,10.6,7,63,ll);for(let o=0;o<6;o++){const r=-28+o*9.2;e(20.57*n,3,r,1.4,7.8,7.8,pe),e(21*n,5.23,r,.98,3.5,3.5,Xn)}for(let o=0;o<11;o++)e(s,11.7,-34+o*5.66,11.1,2.1,3.1,li);e(s,13.56,-5.1,9.2,2.5,43,pe),e(s,15.6,12.2,9.5,1.2,3.4,We),e(s,15.6,-20.4,9.5,1.2,3.4,rn),e(13*n,13,21,6.4,3,4,$a),e(13*n,10,-32,5.2,2.28,3,Au)}e(0,11,-4,29,7,47,pe),e(0,14,20,22,3,8,Xn),e(0,18,-4,23,4,34,Xn),e(0,22,-5,26,6,24,ui),e(0,28,-5,22,4,21,pe),e(0,31,-5,18,3,18,Xn),e(-4,33,-8,8,3,9,ui),e(-4,36,-8,6,1,6,pe);for(const n of hi)e(11.3*n,23,-5,4.88,4,13,rn);return e(6.1,33,-8,4.4,4,4.4,ro),e(0,26,6.2,17,4,3,mo),e(0,21,9,11,8,9,pe),e(0,22,21,6.4,6.34,21,pe),e(0,22,17,6.8,6.8,4,We),e(0,20,32,10.32,11,9.41,rn),e(0,21,36.74,8.41,9.03,1.56,je),e(0,22,37.7,6.76,7,1.55,$a),e(0,23,38.55,4.7,5,.61,16777201),{body:t}}function R0(i,t){const e=t?.1:.13,{model:n,b:s}=Us(i,e),o=t?Cs:pe,r=t?no:ui,a=t?qa:rn;for(const h of hi){s(11.34*h,0,1,2.8,2.6,56,li),s(11.34*h,2,28,2.8,2.75,5,es);for(const u of[-11,16])s(10*h,2,u,3.31,6,2.7,li)}s(0,6,4,19,6,57,r),s(0,10,4,24,13,54,r),s(0,12,34,17,11,12,o),s(0,14,41,12,6,4,o),s(0,14,12,25,3,44,a),s(0,18,4,24,11,50,o),s(0,18,28,22,11,15,mo),s(0,22,21,21,9,18,Qa),s(0,26,24,20,3,14,Rl),s(0,18,26,1.83,13.45,20,o),s(0,29,0,22,4,27,o),s(0,33,-3,12,3,22,r),s(0,36,0,5,5.5,5,es),s(0,15,-25,15,13,16,o),s(0,18,-44,6,7,36,o),s(0,18,-47,6.5,7.7,7,We),s(0,21,-57,27,2,7,a),s(0,18,-61,3.6,13,10,o),s(0,29,-63,3.6,8,8,a),s(0,35,-63,3.8,2,8,We);for(const h of hi){for(const u of[-10,5])s(12*h,19,u,1.48,8,11,mo);s(10*h,30,-6,5.9,4.54,18,a),s(10*h,30,-15.28,4.77,4,2.62,li),s(12*h,10,6,3.56,3.47,23,a),t||s(12*h,11,-5,6.7,6,18,pe)}s(0,10,37,6.84,5,7.5,li),s(0,10.54,40.92,5,3.95,1.42,$a);const{model:c,b:l}=Us(i,e);for(const h of hi)l(h*30,40.6,0,57,1.8,4,je),l(0,40.6,h*30,4,1.8,57,je),l(h*56.5,40.54,0,5,1.92,4.1,ro),l(0,40.54,h*56.5,4.1,1.92,5,ro),l(h*48,40.54,0,3,1.92,4.1,We),l(0,40.54,h*48,4.1,1.92,3,We);l(0,39.5,0,7,4,7,es);const f=t?cp(i,e,(h,u,d)=>{h(-9,34,-2,5.81,2.7,10,u),h(9,34,-2,5.81,2.7,10,d),h(0,37,-63,4,3,5,u)}):{};return{body:n,rotor:c,...f}}function Pb(i){const{model:t,b:e}=Us(i,.5);e(0,0,0,5,4,29,ui),e(0,1,15,4,3,5,pe),e(0,1,18,2,2,2,Xn),e(0,3.5,2,6,2,23,pe),e(0,4,8,4,2,9,mo),e(0,6,8,3,1.8,6,Qa),e(0,7.66,9,2,.54,2,Rl),e(0,5.54,-2,3,.62,5,We);for(const n of hi){for(let o=0;o<5;o++)e(n*(3.55+o*2.35),2,-.1-o*1.6,2.53,2,16-o*1.31,pe),e(n*(3.55+o*2.35),4,5.9-o*2.2,2.53,.67,2.18,o===2?We:Xn);const s=11.55*n;e(s,1,-3,8.8,3,6,rn),e(s,1,-3,6,3,8.75,rn),e(s,4,-3,6.72,1,4.44,je),e(s,4,-3,4.44,1,6.72,je),e(s,5,-3,5,.37,1.32,es),e(s,5,-3,1.32,.37,5,es),e(s,5,-3,2,1,2,no),e(3.84*n,1,-10,4,4,13,pe),e(3.84*n,1,-16,3.48,3,5,li),e(3.84*n,1.5,-18.66,2.42,2,.68,ro),e(6*n,2,-14,9,1.4,4,pe),e(5.34*n,4,-13,1.72,4,7,ui),e(5.34*n,8,-14,1.72,2,5,rn)}return{body:t}}function Db(i){const{model:t,b:e}=Us(i,.5);e(0,0,-9,24,5,86,Cs),e(0,4,-9,26,3,86,no),e(0,6.9,-9,24,1,85,es);for(let n=0;n<5;n++){const s=24-n*4;e(0,0,36+n*3.55,s,6,4,Cs),e(0,4,36+n*3.55,s+1,4,4,no),e(0,7.83,36+n*3.55,s-1,1,4,es)}e(0,7,-1,19,5,39,no),e(0,11,4,16,5,22,no),e(0,14,6,19,4,13,mo),e(0,18,6,20,2,14,We),e(0,19,4,7,3,8,pe),e(0,22,4,2,6,2,es),e(0,26,4,13,1.4,2,je),e(0,8,30,9,3,11,pe),e(0,11,30,7,1,4,We),e(0,11.9,30,3,1,8,We);for(const n of hi)e(10.17*n,8,-12,3.8,3.15,12,rn),e(4*n,12,-10,5,6,8,pe),e(4*n,18,-10,5.4,2,8.5,li),e(13*n,4,17,1,3.45,11,rn),e(13*n,4,24,1,3.45,3,Cs),e(10.63*n,8,10,2,1,16,We),e(4*n,8,-35,2,1.1,13,We),e(10*n,8,-35,1,1,18,rn);return e(0,8,-35,9,1,2,We),{body:t}}function Ib(i){return{officer:A0(i,!1),patrol:Rb(i),policeHeli:R0(i,!0),guard:A0(i,!0),truck:Cb(i),tank:wb(i),heli:R0(i,!1),jet:Pb(i),ship:Db(i)}}const{abs:Pe,min:pn,max:qh,sin:Ve,cos:Mi,hypot:Hn,atan2:gs,PI:Ao}=Math,xn=(i,t,e)=>qh(t,pn(e,i)),hn=(i,t,e)=>{const n=xn((e-i)/(t-i),0,1);return n*n*(3-2*n)},vi=(i,t)=>1-Math.exp(-i*t),Vi=(i,t,e)=>i+gs(Ve(t-i),Mi(t-i))*e,Lb=[2303025,3356485,4343642,5462379].map(i=>new Pt(i)),Oc=[16770734,14600097,16051407,11974061].map(i=>new Pt(i)),C0=new Pt(16756278),Ub=new Pt(16774609),zb=new Pt(16724006);function w0(i,t,e){const n=xn(i-e.x,-36,36),s=xn(t-e.z,-28,28);return Pe(n)-36>Pe(s)-28?n>0?100+s:228-s:s<0?n+36:164-n}function If(i,t,e){const n=(t+256)%256;i.tx=e.x+(n<72?n-36:n<128?36:n<200?164-n:-36),i.tz=e.z+(n<72?-28:n<128?n-100:n<200?28:228-n)}class Fb{birds=[];people=[];cars=[];marks=[];clouds=[];panicAt=0;skidAt=0;constructor(t){let e=0;for(const n of t.entities){if(!n.react)continue;if(n.react==="pigeon"){const c=(this.birds.length+1)*.618034%1;this.birds.push({e:n,seed:c,folded:n.m,motion:null,next:0});continue}const s=n.react==="parked"||n.react==="car",o=++e*.618034%1,r=n.react==="dog",a={e:n,seed:o,next:0,motion:null,yaw:n.ry,notice:(s?1.58:r?.31:.4)*(1+.36*o),alarm:(s?4.3:r?1.08:1.46)*(.86+.3*o),reflex:(s?6.8:r?9.3:6.2)*(1.18-.46*o)};s?this.cars.push(a):this.people.push(a)}}step(t,e){if(e<=0)return;const n=t.player.d;for(n<4.6&&this.flock(t,e),n>.31&&n<28&&this.react(this.people,t,e,pn(23,2.1+3.36*n),!1),n>1.58&&n<190&&this.react(this.cars,t,e,pn(48,7+3.3*n),!0);this.marks.length&&this.marks[0].t<=t.t-1.65;)this.marks.shift();for(;this.clouds.length&&this.clouds[0].t<=t.t-.38;)this.clouds.shift()}flock(t,e){const n=t.player,s=n.d,o=pn(2.4,.128+2.94*s);for(const r of this.birds){const{e:a,seed:c}=r;if(a.dead||a.hidden||s>a.max||t.t<r.next)continue;let l=r.motion;const f=(l?.x??a.x)-n.x,h=(l?.z??a.z)-n.z;if(!l&&(Pe(f)>o||Pe(h)>o))continue;const u=Hn(f,h),d=xn((f*n.vx+h*n.vz)/(u||1),0,3.8),m=1-hn(pn(.68*s,.64*o),o*(.8+.2*c),u-d*s*.12);if(!l){if(m<.04||u<s*.5)continue;l=r.motion={x:a.x,z:a.z,ry:a.ry,fear:0}}l.fear+=(m-l.fear)*vi(m>l.fear?9+4*c:3.8,e);const g=Vi(a.ry,gs(-f,-h),hn(.02,.43,l.fear));if(l.start===void 0)l.x=a.x,l.z=a.z,l.ry=Vi(l.ry,g,vi(14,e)),l.fear>.26+.13*c&&(l.start=t.t,l.floor=a.y,l.bearing=gs(f,h)+(c-.5)*1.5,l.distance=pn(.95,.045+1.53*s)*(.84+.26*c),l.height=pn(.39,.035+.86*s),l.fromX=l.x,l.fromZ=l.z);else{const x=(t.t-l.start)/(.69+.22*c);if(x<1){const p=l.distance*hn(0,1,x),_=4*x*(1-x),v=.5+.5*Mi(x*Ao*2*(4+c));l.x=l.fromX+Ve(l.bearing)*p,l.z=l.fromZ+Mi(l.bearing)*p,l.ry=Vi(l.ry,l.bearing,vi(18,e)),a.onGround=!1,a.y=l.floor+l.height*_*(.88+.12*v),a.wings&&(a.m=a.wings[Math.round(v*(a.wings.length-1))])}else{a.m=r.folded,a.onGround=!0;const p=a.x-l.x,_=a.z-l.z,v=Hn(p,_),y=Hn(a.x-n.x,a.z-n.z)>.82*o?hn(1,1.42,x)*(1-hn(.07,.28,l.fear)):0,M=pn(1,y*e*.94/(v||1));l.x+=p*M,l.z+=_*M;const T=Vi(g,gs(p,_),y*hn(.04,.19,v));if(l.ry=Vi(l.ry,T,vi(10,e)),l.fear<.01&&v<.025){r.motion=null,r.next=t.t+.19;continue}}}if(l.start===void 0&&m<.01&&l.fear<.008){r.motion=null;continue}a.x=l.x,a.z=l.z,a.ry=l.ry}}react(t,e,n,s,o){const r=e.player,a=r.d,c=r.vx*a,l=r.vz*a;for(const f of t){const{e:h,seed:u}=f;if(h.dead||a>h.max){f.motion=null;continue}if(f.next>e.t||a<f.notice)continue;let d=f.motion;const m=d?d.x:h.x,g=d?d.z:h.z,x=m-r.x,p=g-r.z;if(!d&&(h.hidden||a>(o?65:22)||Pe(x)>s||Pe(p)>s))continue;const _=Hn(x,p);if(!d&&(_>=s||_<.5*a))continue;const v=h.cruise||0,b=c-v*Ve(f.yaw),y=l-v*Mi(f.yaw),M=xn((x*b+p*y)/(b*b+y*y+.001),0,o?.35:.24),T=Hn(x-b*M,p-y*M),A=1-hn(pn(.68*a,.64*s),s*(.85+.15*u),_*.37+T*.63),S=hn(f.notice,f.alarm,a),E=A*S*hn(0,s*.23,s-_)*(.87+.13*hn(0,.18,M));if(!d){if(E<.012)continue;d=f.motion={x:m,z:g,ry:h.ry,homeX:m,homeZ:g,homeY:h.y,yaw:h.ry,age:0,fear:0,flight:0,speed:0,puffAt:0,side:u<.5?-1:1},o&&(d.fx=Ve(f.yaw),d.fz=Mi(f.yaw),d.yaw=f.yaw,d.speed=v,d.x-=v*n*d.fx,d.z-=v*n*d.fz,d.slide=d.markAt=d.park=d.parkRate=0,d.front=x*d.fx+p*d.fz<0,d.dodge=x*d.fz-p*d.fx>0?3.1:-2.46)}d.age+=n,d.fear+=(E-d.fear)*vi(E>d.fear?f.reflex:2.55,n),d.calm=E<.006&&d.fear<.006,d.look=hn(.015,.33,d.fear);const w=(o?.17:.19)+.09*u;if(d.flight=hn(w,.68+.12*u,d.fear),d.flight>.025&&d.fledAt===void 0&&(d.fledAt=d.age),!d.startled&&d.flight>.24){d.startled=d.age;const U=o?"skidAt":"panicAt";e.t>=this[U]&&(e.onEvent?.(o?"skid":"panic",xn(.24+.65*A*S,.2,.94)),this[U]=e.t+(o?.65:.79))}(o?this.drive(f,e,n):this.run(f,e,n,s))&&(f.motion=null,f.next=e.t+.22+u*.32)}}run({e:t,motion:e,seed:n},s,o,r){const a=s.player,c=t.react==="dog",l=t.update?t.x:e.homeX,f=t.update?t.z:e.homeZ,h=t.update?t.y:e.homeY,u=t.update?t.ry:e.yaw,d=e.x-a.x,m=e.z-a.z,g=Hn(l-e.x,f-e.z),x=Vi(u,gs(-d,-m),e.look*(c?.82:.61)),p=pn(c?5.7:4.6,a.d*(c?2.45:2.14)+.33)*(.92+.16*n);let _=x;if(e.fledAt===void 0)e.x=l,e.z=f;else{const M=e.flight>.024,T=Hn(l-a.x,f-a.z)>.79*r,A=!M&&(e.returning?e.fear<.2:e.fear<.14&&T);e.returning=A;const S=M?p*Math.sqrt(e.flight):A?(c?3.8:3.15)*(t.update?1:pn(1,g*2.8)):0;e.speed+=(S-e.speed)*vi(M?c?12:8:7,o);const E=o*e.speed;if(t.sidewalk){if(e.s===void 0){e.s=w0(e.x,e.z,t.sidewalk),If(e,e.s+1.2,t.sidewalk);const N=Hn(e.tx-a.x,e.tz-a.z);If(e,e.s-1.2,t.sidewalk),e.dir=N>Hn(e.tx-a.x,e.tz-a.z)?1:-1}const L=(w0(l,f,t.sidewalk)-e.s+384)%256-128;e.s=(e.s+(A?xn(L,-E,E):e.dir*E)+256)%256,If(e,e.s,t.sidewalk),A&&Pe(L)<1.3&&(e.tx=l,e.tz=f)}else if(A)e.tx=l,e.tz=f;else{const L=e.side*((c?.34:.18)+.18*Ve(e.age*4.2+n*9)),N=gs(d,m)+L;e.tx=xn(e.x+Ve(N),-36.2,36.2),e.tz=xn(e.z+Mi(N),-27.3,27.3),Hn(e.tx-e.x,e.tz-e.z)<.15&&(Pe(d)>Pe(m)?e.tz=xn(e.z+e.side,-27.3,27.3):e.tx=xn(e.x+e.side,-36.2,36.2))}const w=e.tx-e.x,P=e.tz-e.z,U=Hn(w,P),B=pn(1,E/(U||1));e.x+=w*B,e.z+=P*B;const H=hn(.05,.8,e.speed)*(A?hn(.08,.75,g):1);_=Vi(x,gs(w,P),H),M&&e.flight>.25&&e.puffAt<e.age&&(e.puffAt=e.age+.21-.08*e.flight,this.puff(s,e.x-.18*Ve(e.ry),h,e.z-.18*Mi(e.ry),.12*e.flight,!1)),A&&g<.044&&(e.x=l,e.z=f,e.fledAt=e.s=void 0,e.speed=0)}const v=s.t*(c?17:13)+n*11,b=e.startled?Ve(Ao*pn(1,(e.age-e.startled)/.32)):0,y=pn(1,e.speed/p);return e.ry=Vi(e.ry,_,vi(c?14:10,o)),t.x=e.x,t.z=e.z,t.ry=e.ry+Ve(v)*.095*y,t.y=h+t.scale*(.08*y*Pe(Ve(v))+.13*b*e.look),e.fledAt===void 0&&e.calm?Pe(Ve((u-t.ry)*.5))>.06?!1:(t.x=l,t.z=f,t.y=h,t.ry=u,!0):!1}drive({e:t,motion:e,seed:n},s,o){const{fx:r,fz:a,age:c}=e,l=e.calm,f=e.fledAt===void 0?0:c-e.fledAt;if(t.react==="parked"){e.flight>.025&&(e.peak=qh(e.peak||0,e.flight));const h=e.peak&&(e.fear>.11||f<1)?.18*e.peak+.82*hn(.035,.64,e.peak):0,u=h?3.6+n*.7:2.55+n*.3,d=e.park-h,m=e.parkRate+u*d,g=Math.exp(-u*o);e.park=h+(d+m*o)*g,e.parkRate=(e.parkRate-u*m*o)*g;const x=(e.front?-1:1)*(6+n*3.5),p=x*e.park,_=-2.44*Ve(Ao*e.park);e.x=e.homeX+r*p+a*_,e.z=e.homeZ+a*p-r*_;const v=-gs(2.44*Ao*Mi(Ao*e.park),Pe(x))*Math.sign(x);if(e.ry=Vi(e.ry,e.yaw+v*qh(0,Ve(Ao*e.park))**.6,vi(10,o)),e.braking=Pe(e.parkRate)<.62&&e.look>.18,l&&e.park<.001&&Pe(e.parkRate)<.01)return t.x=e.homeX,t.z=e.homeZ,t.ry=e.yaw,t.y=e.homeY,!0}else{const h=t.x-e.x,u=t.z-e.z,d=h*r+u*a-t.cruise*o,m=u*r-h*a,g=Pe(d)>80;if(g&&Hn(e.x-s.player.x,e.z-s.player.z)>s.player.d*8||l&&Pe(d)<.04&&Pe(m)<.03&&Pe(e.slide)<.08)return t.ry=e.yaw,!0;const x=t.cruise,p=xn(g?0:d*1.76,-6,6),v=(e.front||f>.48+n*.24?-.67:.36)*e.flight-.13*e.look,b=x*(1+v)+p*(1-.84*e.flight);e.braking=b<x*.83||b<e.speed-1.8,e.speed+=xn((b-e.speed)*vi(6.2,o),-24*o,15*o);const y=e.dodge*(.08*e.look+.92*e.flight),M=xn((y-m)*5.1,-6.3,6.3);e.slide+=(M-e.slide)*vi(10,o),e.x+=o*(e.speed*r+e.slide*a),e.z+=o*(e.speed*a-e.slide*r),e.ry=Vi(e.ry,e.yaw+xn(gs(e.slide,e.speed),-.68,.68),vi(11,o)),t.y=s.height(e.x,e.z),t.hidden=t.y===s.groundY}return t.x=e.x,t.z=e.z,t.ry=e.ry,e.markAt<=c&&!t.hidden&&e.fledAt!==void 0&&(e.markAt=c+.048,this.skid(e,s,e.flight>.23&&(e.braking||Pe(e.ry-e.yaw)>.13||Pe(e.parkRate)>.58))),!1}skid(t,e,n){const s=Mi(t.ry),o=Ve(t.ry),r=t.x-o*1.37,a=t.z-s*1.37;if(t.lastX!==void 0&&n){for(const c of[-.92,.92]){const l=r+s*c,f=a-o*c,h=l-(t.lastX+t.lastC*c),u=f-(t.lastZ-t.lastS*c),d=Hn(h,u);d<.07||d>2.6||(this.marks.length>=156&&this.marks.shift(),this.marks.push({t:e.t,x:l-h*.5,z:f-u*.5,length:d+.04,c:u/d,s:h/d}))}t.puffAt<t.age&&(t.puffAt=t.age+.12,this.puff(e,r+s*.88*t.side,e.height(r,a),a-o*.88*t.side,.34,!0))}t.lastX=r,t.lastZ=a,t.lastC=s,t.lastS=o}puff(t,e,n,s,o,r){this.clouds.length>=92&&this.clouds.shift(),this.clouds.push({x:e,y:n,z:s,size:o,smoke:r,t:t.t})}draw(t,e,n,s=!0){const o=e.player,r=o.d;if(!(r<.31||r>82)){for(const a of this.marks){const c=(e.t-a.t)/1.65,l=a.x,f=a.z;if(e.terrain?.depth(l,f)>.05||e.height(l,f)===e.groundY)continue;const h=e.terrain?.floorAt(l,f,r)??e.height(l,f);t.cube((l-o.x)/r,(h-n)/r+.003,(f-o.z)/r,.21*(1-c*.66)/r,.009,a.length/r,Lb[pn(3,Math.floor(c*4))],a.c,a.s)}for(const a of this.clouds){const c=(e.t-a.t)/.38,l=a.size/r*(1-c*c),f=(a.x-o.x)/r,h=(a.y-n+a.size*(.45+1.8*c))/r,u=(a.z-o.z)/r;t.cube(f,h,u,l,l*.83,l,a.smoke?Oc[3]:Oc[1]),t.cube(f-l*.85,h+l*.65,u+l*.5,l*.58,l*.7,l*.64,a.smoke?Oc[2]:Oc[0])}if(s&&r<13)for(const{e:a,motion:c}of this.people){if(!c?.startled||a.dead||a.hidden||c.age-c.startled>.42)continue;const l=(c.age-c.startled)/.42,f=.098*Ve(l*Ao)*a.scale/r,h=e.terrain?.depth(a.x,a.z)??0,u=(a.y+a.m.top*a.scale-n-h+.12+.25*l)/r;for(let d=-1;d<=1;d++){const m=e.yaw+d*1.86,g=(.13+.28*l)/r;t.cube((a.x-o.x)/r+Ve(m)*g,u+f*(1-Pe(d)),(a.z-o.z)/r+Mi(m)*g,f,f*1.65,f,d===0?Ub:C0)}}if(r>=1.58&&r<26)for(const{e:a,motion:c}of this.cars){if(!c||a.dead||a.hidden||c.look<.08)continue;const l=Mi(c.ry),f=Ve(c.ry),h=a.y-n+1-(e.terrain?.depth(a.x,a.z)??0),u=c.look*(c.braking?1:.73+.14*Ve((s?8:2)*c.age));for(const d of[-.67,.67])t.cube((a.x-o.x-2.31*f+d*l)/r,h/r,(a.z-o.z-2.31*l-d*f)/r,.59*u/r,.34*u/r,.18*u/r,c.braking?zb:C0,l,f)}}}}const{min:tn,max:ti,abs:ni,hypot:bi,cos:Vn,sin:Tn,atan2:Wi,PI:fl,round:Ir}=Math,Lf=2*fl,Uf={officer:{name:"Police Officer",size:1.58,speed:5.5,foot:!0},patrol:{name:"Police Cruiser",size:4.15,speed:22,unload:"officer"},policeHeli:{name:"Police Helicopter",size:8.7,speed:40,rotor:!0},guard:{name:"National Guard",size:1.78,speed:6,foot:!0},truck:{name:"Guard Transport",size:6.4,speed:26,unload:"guard"},tank:{name:"Tank",size:8.2,speed:21,heavy:!0},heli:{name:"Guard Helicopter",size:12.3,speed:65,rotor:!0},jet:{name:"Jet",size:16,speed:0,wing:!0},ship:{name:"Patrol Ship",size:42,speed:0,heavy:!0}};function ma(i,t,e){return ni(i)<46&&ni(t)<37||ni(i-Ir(i/92)*92)>35+e||ni(t-Ir(t/74)*74)>26+e}function Sr(i,t,e,n=i.height(t,e)){return n===i.groundY||i.terrain?.kindAt?.(t,e,i.player.d)==="water"}function zf(i,t){return Wi(Tn(i-t),Vn(i-t))}const Nb=[0,.35,-.35,.78,-.78,1.3,-1.3,1.72,-1.72,2.32,-2.32,fl];class Ob{aspect=16/9;units=[];shots=[];sparks=[];smoke=[];deadlines={};audio={sirens:0,rotors:0,engines:0};pulse=0;shake=0;level=0;chatter=null;lastSmoke=-1;nextPulse=null;constructor(t,e){this.region=e,this.random=jn(78931+e*733),this.models=e<3?Ib(t):{},e===0&&(this.crowd=new Fb(t))}radio(t,e,n){this.chatter={from:e,line:n,start:t.t}}escalate(t){const e=t.player.d,n=this.level,s=e>=175e3?8:e>=2500?7:e>=180?6:e>=52?5:e>=13?4:e>=7?3:e>=3.6?2:e>=.58?1:0;s!==n&&(this.level=s,s===2?(this.radio(t,"SFPD",bi(t.player.x,t.player.z)<55?"Dispatch, something’s moving through Alamo Square.":"Dispatch, we’re checking out a strange sighting."),t.onEvent?.("dispatch")):s===3?(this.radio(t,"Air unit","We have eyes on it. It’s still growing."),t.onEvent?.("air")):s===4?(this.radio(t,"National Guard","Ground units on scene. Send air support."),t.onEvent?.("guard")):s===5?this.radio(t,"Air command","Inbound over San Francisco."):s===6?this.radio(t,"Dispatch","We’ve lost contact with half the city."):s===7?(this.radio(t,"Coast Guard",t.bridgeGone?"The Golden Gate is gone. Repeat, gone.":"All stations, evacuate the coast."),t.onEvent?.("guard")):s===8&&this.radio(t,"Emergency broadcast","We can see it from orbit."))}deploy(t,e,n,s,o,r=1){if(!Uf[e]||!this.models[e])return null;let a=this.units.find(d=>d.hidden);const c=Uf[e],l=this.models[e],f=c.size*r;if(!a){if(this.units.length>=42)return null;a=t.add(l.body,{size:f}),this.units.push(a)}const h=!!(c.rotor||c.wing),u=h?this.altitude(t,e,n,s,r):e==="ship"?t.groundY:t.height(n,s);return Object.assign(a,{kind:e,kit:l,spec:c,name:c.name,m:l.body,x:n,y:u,z:s,ry:o,scale:r,size:f,radius:.19*f,gain:c.foot?.63:c.wing?.28:.38,hidden:!1,dead:!1,onGround:!h&&e!=="ship",born:t.t,phase:this.random()*Lf,spin:this.random()<.5?1:-1,vx:0,vz:0,speed:0,unloaded:!1,lastTrail:-1,trail:[]}),a}altitude(t,e,n,s,o){const{d:r}=t.player,a=t.height(n,s);if(this.region!==0)return a+.82*r;const l=ni(n)<39&&ni(s)<30?8:r<90?21:44;return a+ti(l,e==="jet"?1.12*r:.84*r,o*7.5)}entry(t,e,n){const s=t.player,o=(bi(s.vx,s.vz)>.45?Wi(s.vx,s.vz):t.t*1.83)+e;return[s.x+Tn(o)*n*s.d,s.z+Vn(o)*n*s.d,o]}patrol(t,e){const n=t.player,s=n.d,o=this.models.patrol.body,r=t_(t,this.aspect,e*bi(o.extent,o.top+.3));let a,c=1/0;const l=[[0,1],[0,-1],[1,0],[-1,0]];ni(n.x)<36&&ni(n.z)<27&&l.push(...l.map(([h,u])=>[h,u,!0]));for(const[h,u,d]of l){const m=h||d?n.x:Ir((n.x-46)/92)*92+46+u*2,g=u||d?n.z:Ir((n.z-37)/74)*74+37-h*2;for(let x=.5;x<=12;x+=.25){const p=m+h*x*s,_=g+u*x*s,v=t.height(p,_);if(!ma(p,_,2)||Sr(t,p,_,v))break;if(!r(p,_,v))continue;const y=bi(p-n.x,_-n.z)/s+this.random()*1.6-.9*(h*n.vx+u*n.vz);y<c&&(c=y,a={x:p,z:_,heading:Wi(-h,-u)});break}}if(!a)return;const f=this.deploy(t,"patrol",a.x,a.z,a.heading,e);return f&&(f.speed=tn(4.8*s,f.spec.speed*e+.52*s)),f}groundTeam(t,e,n){const s=t.player,o=s.d,a=Uf[e].foot?ti(1,o*.08):ti(e==="tank"?1.25:1,tn(1.5,o*.056));if(e==="patrol")return this.patrol(t,a);for(let c=0;c<10;c++){let[l,f,h]=this.entry(t,n+(this.random()-.5)*(.78+c*.48),3.65+this.random()*1.18);if(!ma(l,f,2)){const u=Ir((l-46)/92)*92+46,d=Ir((f-37)/74)*74+37;ni(u-l)<ni(d-f)?l=u+2*Math.sign(u-l):f=d+2*Math.sign(d-f)}if(!(Sr(t,l,f)||bi(l-s.x,f-s.z)<2*o))return h=Wi(s.x-l,s.z-f),this.deploy(t,e,l,f,h,a)}}dismount(t,e){e.unloaded=!0;const n=e.spec.unload,s=e.scale*(n==="guard"?1.45:1),o=Vn(e.ry),r=Tn(e.ry);for(const a of[-1,1]){const c=e.x+o*a*2*e.scale,l=e.z-r*a*2*e.scale;!ma(c,l,0)||Sr(t,c,l)||this.deploy(t,n,c,l,e.ry,s)}}ground(t,e,n,s,o){const r=t.player,a=r.d,c=e.spec.foot,l=c?.15:1.3*e.scale,f=c?1.05:e.kind==="tank"?1.55:1.9,h=s/a,u=e.kind==="patrol"&&h>=2.45;e.spec.unload&&!e.unloaded&&!u&&(h<2.45||o>1.55)&&this.dismount(t,e);const d=Tn(e.phase+o*.97)*tn(1,h*.32),m=Wi(r.x-e.x,r.z-e.z),g=u&&Vn(m-e.ry)>.7?e.ry:m+d*.57,x=tn(c?2.42:4.8,e.spec.speed*e.scale/a+(c?.27:.52))*a,p=h<f||e.spec.unload&&e.unloaded&&o<2.1,_=p?0:x*Go(h-f+.25,.24,1);e.speed+=(_-e.speed)*(1-Math.exp(-n*(_?5.2:11)));let v=p?m+(e.spec.unload?e.spin*.98:0):g;if(e.speed>.01*a){const y=e.speed*n;let M=-1/0,T=v;for(const A of Nb){const S=g+A,E=e.x+Tn(S)*y,w=e.z+Vn(S)*y;if(!ma(E,w,l)||Sr(t,E,w))continue;const P=Vn(A)+.26*Vn(S-e.ry)+.16*e.spin*Tn(A);if(P>M&&(M=P,T=S),P>1.16)break}M>-1/0?(e.x+=Tn(T)*y,e.z+=Vn(T)*y,p||(v=T)):e.speed=0}e.ry+=zf(v,e.ry)*tn(1,(c?16:6)*n);for(const y of this.units){if(y===e||y.dead||y.hidden||!y.onGround||!c&&y.spec.foot)continue;const M=(e.size+y.size)*(c?.26:.58),T=e.x-y.x,A=e.z-y.z,S=bi(T,A);if(S>=M||S===0||bi(e.x-r.x,e.z-r.z)<=a*.5+e.radius)continue;const E=(M-S)*tn(.5,n*7)/S,w=e.x+T*E,P=e.z+A*E;ma(w,P,l)&&!Sr(t,w,P)&&(e.x=w,e.z=P)}const b=t.height(e.x,e.z);if(Sr(t,e.x,e.z,b)){s>a*.5+e.radius&&(e.hidden=!0);return}e.y=b+.08+(c?ni(Tn(o*12+e.phase))*.13*e.scale*tn(1,e.speed):0)}helicopter(t,e){const n=t.player,[s,o,r]=this.entry(t,this.random()*2.6-1.3,4.65);this.deploy(t,e,s,o,r+fl,ti(1,n.d*(e==="heli"?.038:.067)))}circle(t,e,n,s){const o=t.player,r=o.d,a=e.phase+e.spin*s*.93,c=1.88+.68*Tn(s*1.39+e.phase),l=s>2.5?ti(.13,ni(Vn((s-2.5)*.69))):1,f=o.x+Tn(a)*c*r*l,h=o.z+Vn(a)*c*r*l,u=f-e.x,d=h-e.z,m=tn(3.35,5.9*r/(bi(u,d)||1)),g=1-Math.exp(-n*4.1);e.vx+=(u*m-e.vx)*g,e.vz+=(d*m-e.vz)*g,e.x+=e.vx*n,e.z+=e.vz*n,e.ry+=zf(Wi(o.x-e.x,o.z-e.z),e.ry)*tn(1,n*5.3);const x=this.altitude(t,e.kind,e.x,e.z,e.scale)+.07*r*Tn(e.phase+s*3);e.y+=(x-e.y)*tn(1,n*5)}flyby(t){const e=t.player,n=e.d,[s,o,r]=this.entry(t,(this.random()-.5)*2.65,5.95),a=(this.random()<.5?-1:1)*(.45+this.random()*1.28),c=Wi(e.x+(e.vx*.39+Vn(r)*a)*n-s,e.z+(e.vz*.39-Tn(r)*a)*n-o),l=this.deploy(t,"jet",s,o,c,ti(1,n*(.017+this.random()*.006)));l&&(l.vx=Tn(c)*n*4.18,l.vz=Vn(c)*n*4.18,t.onEvent?.("air",this.region===2?.12:.26))}ship(t){const e=t.player,n=e.d;for(let s=0;s<12;s++){const[o,r]=this.entry(t,(this.random()-.5)*Lf,3.15+this.random()*2.3);if(!t.terrain.waterAt(o,r,n))continue;const a=Wi(e.x-o,e.z-r);return this.deploy(t,"ship",o,r,a,ti(1,n*.011))}}sail(t,e,n,s){const o=t.player,a=Wi(o.x-e.x,o.z-e.z)+e.spin*(s>2?1.18:.28),c=e.scale*113*n;for(const l of[0,.45,-.45,1,-1,1.7,-1.7,fl]){const f=a+l,h=e.x+c*Tn(f),u=e.z+c*Vn(f);if(t.terrain.waterAt(h,u,o.d)){e.x=h,e.z=u,e.ry+=zf(f,e.ry)*tn(1,n*3.4);break}}}dispatch(t){const e=t.player,n=e.d,s={};for(const r of this.units)!r.hidden&&!r.dead&&r.size>n*.07&&(r.kind==="patrol"||bi(r.x-e.x,r.z-e.z)<6*n)&&(s[r.kind]=(s[r.kind]||0)+1);const o=(r,a,c,l)=>(this.deadlines[r]===void 0&&(this.deadlines[r]=t.t+l),(s[r]||0)>=a||this.deadlines[r]>t.t?!1:(this.deadlines[r]=t.t+c*(.87+.32*this.random()),!0));if(this.region===0){const r=this.random()<.5?1:-1;n<25&&o("patrol",2,2.45,.39)&&this.groundTeam(t,"patrol",r*.47),n<14&&o("officer",4,2.14,.78)&&this.groundTeam(t,"officer",-r*.26),n>=7&&n<40&&o("policeHeli",1,4.3,1.11)&&this.helicopter(t,"policeHeli"),n>=13&&n<65&&o("truck",2,2.7,.62)&&this.groundTeam(t,"truck",r*.14),n>=13&&n<47&&o("guard",4,1.62,1.02)&&this.groundTeam(t,"guard",-r*.68),n>=18&&n<128&&o("tank",2,2.58,1.42)&&this.groundTeam(t,"tank",r*.26),n>=14&&n<390&&o("heli",n<32?1:2,3.24,1.36)&&this.helicopter(t,"heli")}n>=52&&o("jet",1,this.region===2?14:9.8,.83)&&this.flyby(t),n>=165&&o("ship",this.region===2?1:2,this.region===2?5.8:2.8,.48)&&this.ship(t)}signal(t,e,n){const s=t.player.d;if(this.region>1||s<350||s>=12e4||!e.spec.wing&&e.kind!=="ship"||(this.nextPulse===null&&(this.nextPulse=t.t+2.6),t.t<this.nextPulse||n<1.12||n>3.6||this.shots.length))return;const o=e.x,r=e.y+e.m.top*e.scale*.6,a=e.z;this.shots.push({x:o,y:r,z:a,energy:.52,duration:.43+.075*n,start:t.t,curve:(this.random()<.5?1:-1)*(.34+this.random()*.35)}),this.nextPulse=t.t+5.5+this.random()*2.8}updateShots(t,e){this.pulse*=Math.exp(-e*9),this.shake*=Math.exp(-e*7);for(let n=this.shots.length-1;n>=0;n--){const s=this.shots[n];if(t.t<s.start+s.duration)continue;this.shots.splice(n,1),this.pulse=tn(1,this.pulse+.68*s.energy);const o=Wi(s.x-t.player.x,s.z-t.player.z);this.sparks.push({a:o,energy:s.energy,start:t.t}),t.onEvent?.("absorb",s.energy)}for(;this.sparks.length&&t.t-this.sparks[0].start>.34;)this.sparks.shift();for(;this.smoke.length&&t.t-this.smoke[0].start>3.1;)this.smoke.shift()}eaten(t,e){if(this.region>=3)return;const n=t.player.d;e.kind&&e.spec&&e.size>.1*n&&(this.shake=ti(this.shake,tn(.75,e.size/n)),e.kind==="patrol"&&!this.lostCar&&t.t-(this.chatter?.start||0)>3.8&&n<13&&(this.radio(t,"SFPD","Dispatch, it just swallowed a cruiser!"),this.lostCar=!0));const s=e.terrain==="block"||e.size>=7&&!e.update&&!e.terrain&&!e.kit;if(this.region===0&&n>=10&&(s||e.onGround&&e.kit)&&e.size>n*.19&&t.t-this.lastSmoke>.15&&!e.goal){this.lastSmoke=t.t;const o=tn(n*.68,e.size);this.smoke.push({x:e.x,z:e.z,y:t.height(e.x,e.z),size:o,start:t.t,seed:this.random()*Lf}),this.shake=ti(this.shake,tn(.85,o/n))}}step(t,e){if(!t.started||e<=0||this.region>=3||(this.crowd?.step(t,e),this.escalate(t),this.level<2))return;this.updateShots(t,e);const n=t.player,s=n.d,o=this.audio;o.sirens=o.rotors=o.engines=0;for(const r of this.units)(r.dead||bi(r.x-n.x,r.z-n.z)>(r.kind==="patrol"?14:10)*s)&&(r.hidden=!0);t.escape||this.dispatch(t);for(const r of this.units){if(r.hidden||r.dead)continue;const a=t.t-r.born,c=bi(r.x-n.x,r.z-n.z);if(r.spec.rotor?this.circle(t,r,e,a):r.spec.wing?(r.x+=r.vx*e,r.z+=r.vz*e,a>4.8&&c>s*5&&(r.hidden=!0)):r.kind==="ship"?this.sail(t,r,e,a):this.ground(t,r,e,c,a),r.hidden)continue;const l=c/s,f=Go(1-l/5.5,0,1),h=f*f*(3-2*f)*tn(1,4*r.size/s,a*2.4);r.kit.flashA&&(o.sirens=ti(o.sirens,h)),r.spec.rotor&&(o.rotors=ti(o.rotors,h)),(r.spec.wing||r.spec.heavy)&&(o.engines=ti(o.engines,h)),r.size>s*.044&&this.signal(t,r,l),!r.spec.foot&&t.t-r.lastTrail>.036&&(r.lastTrail=t.t,r.trail.push({x:r.x,y:r.y,z:r.z,t:t.t,ry:r.ry}),r.trail.length>16&&r.trail.shift())}}}const{floor:Ys,abs:Yi,sin:fp,cos:Bb,min:kb}=Math,Hb=2*Math.PI,Vb=320,Gb=[1.6,4.8,17,49],Wb=Array.from({length:9},(i,t)=>{const e=.03*2**t;return{i:t,unit:e,spacing:e*3.58,c:Bb(t*1.97+.4),s:fp(t*1.97+.4)}});function P0(i,t,e){let n=Math.imul(i,1821285621)^Math.imul(t,2135587861)^Math.imul(e+1,2654435769);return n=Math.imul(n^n>>>16,569420461),n=Math.imul(n^n>>>15,1935289751),(n^n>>>15)>>>0}function Xb(i){const t="#fff1ce",e="#81502e",n="#eda445",s="#218680",o="#324256",r="#df533b",a="#55963d",c="#a0c154",l="#837c71",f="#607780",h="#d3ab7d";function u(z,q){const rt=i.model();return q((j,J,ft,gt,_t,It,te)=>rt.box(.1*j,.1*(J+_t/2),.1*ft,.1*gt,.1*_t,.1*It,te)),{name:z,m:rt}}const d=u("Acorn",z=>{z(0,0,0,6,4,8,"#ca7437"),z(0,1,3,4,2,4,n),z(0,0,-3,8,5,3,e),z(0,2,-5,2,2,2,"#553829"),z(-2,4,-3,2,1.5,2,h)}),m=u("Fallen Leaf",z=>{z(0,0,0,4,1,8,"#cf7633"),z(0,0,-.5,7,1.2,4,n),z(-1,1,-1,2,1,4,"#f7c461"),z(0,1,2,1,1,7,e)}),g=u("Pebble",z=>{z(0,0,0,9,3,6,l),z(-.5,3,-1,6,2,5,"#ada798"),z(-1,5,-1,2,.5,2,"#cbc3ad")}),x=u("Clover",z=>{z(0,0,2,1,1,6,"#468239"),z(0,1,-2.5,4,2,4,a),z(-2.5,1,1,4,2,4,"#70ac41"),z(2.5,1,1,4,2,4,a),z(0,3,0,2,1,2,c)}),p=u("Toadstool",z=>{z(0,0,0,3,6,3,t),z(0,5,0,9,2,7,"#b8412c"),z(0,6,0,7,2,9,r),z(0,8,0,5,1,5,"#f16c39"),z(-2,8,2,2,1.3,2,t),z(1,9,-1,1.5,.5,1.5,t)}),_=u("Pine Cone",z=>{for(let q=0;q<4;q++)z(q%2-.5,.5,q*2.2-3.2,7-q*.8,5-q*.56,2.3,q%2?e:"#a46032"),z(q%2-1,5-q*.56,q*2.2-3.2,3,.9,1.6,"#c78d50")}),v=u("Fern",z=>{z(0,0,0,5,2,5,"#347445");for(let q=-2;q<=2;q++){const rt=7-Yi(q)*1.7;z(q*2,1,q%2,1.6,rt,2,q%2?a:"#498448"),z(q*2.35,rt,q%2,2,1.5,2.5,q%2?c:"#80b54b")}}),b=u("Sandstone",z=>{z(0,0,0,10,3,7,"#94765e"),z(0,1,0,7,4,9,"#ab8d70"),z(-1,5,-1,6,2,6,h),z(3,2,2,3,2,4,"#c5a580")}),y=u("Quarter",z=>{z(0,0,0,10,1,6,f),z(0,0,0,6,1,10,f),z(0,1,0,9,.6,6,"#c3d0cc"),z(0,1,0,6,.6,9,"#c3d0cc"),z(-.4,1.6,-.5,4,.6,4,"#83999d"),z(0,1.6,2,5,.6,1,"#83999d")}),M=u("Bottle Cap",z=>{z(0,0,0,9,2,7,"#aa3726"),z(0,0,0,7,2,9,"#aa3726"),z(0,2,0,7,1,7,r),z(0,3,0,2,.5,5,t),z(0,3,0,5,.5,2,t)}),T=u("Muni Ticket",z=>{z(0,0,0,10,1,6,t),z(-3,1,0,3,.3,6,r),z(1,1,-1,4,.35,1,o),z(0,1,1,2,.35,1,s)}),A=u("Coffee Cup",z=>{z(0,0,0,5,8,5,t),z(0,2,0,5.5,4,5.5,"#ba7954"),z(0,3,2.8,2,2,.4,s),z(0,8,0,6,1.2,6,o),z(0,9,0,5,1,5,"#516677"),z(1,10,1,2,.3,1,o)}),S=u("Newspaper",z=>{z(0,0,0,8,1.6,11,"#d3cab6"),z(0,1.6,0,8,.5,10,t),z(0,2,-3,7,.4,2,o),z(-1.5,2,.5,3,.4,3,f);for(let q=0;q<4;q++)z(2,2,q,2,.4,.5,l)}),E=u("Fruit Crate",z=>{z(0,0,0,8,6,8,e);for(const q of[1,4])z(0,q,0,9,1.75,9,"#be864b");for(const q of[-2,2])for(const rt of[-2,2])z(q,6,rt,3,2,3,q===rt?"#da6633":n)}),w=u("Traffic Cone",z=>{z(0,0,0,8,1,8,o),z(0,1,0,6,3,6,"#f57024"),z(0,4,0,4,3,4,t),z(0,7,0,3,3,3,"#fa6429"),z(0,10,0,1,.3,1,e)}),P=u("Parcel",z=>{z(0,0,0,9,6,7,"#bc8659"),z(0,0,0,2,6.1,7.1,"#e9bd81"),z(2,6,1,2.5,.3,2,t),z(2,6.3,1,1.8,.3,.6,o)}),U=u("Road Barrel",z=>{z(0,0,0,9,1,9,o),z(0,1,0,7,9,7,"#e4612c");for(const q of[3,7])z(0,q,0,7.1,1.5,7.1,t);z(0,10,0,4,.5,4,n)}),B=u("Road Barrier",z=>{for(const q of[-3.8,3.8])z(q,0,0,1.3,5,1.4,o),z(q,0,0,2,.8,4,f),z(q,5,0,1.6,1,1.6,n);z(0,2,0,10,2,1.5,t);for(const q of[-3,0,3])z(q,2,0,1.4,2.1,1.6,r)}),H=u("Planter",z=>{z(0,0,0,8,3,6,"#966349"),z(0,2,0,9,1.5,7,"#c18b63"),z(0,3,0,7,2,5,a),z(-2,5,1,4,2,3,"#86ad4b"),z(2,4,0,3,2,4,"#6c9842");for(const q of[-2,2])z(q,6,q*.5,1.7,1.5,1.7,q>0?n:"#eb7783")}),L=u("Clam Shell",z=>{z(0,0,0,8,2,6,"#ce9470");for(let q=-2;q<=2;q++){const rt=2.5-Yi(q)*.75;z(q*2,1,0,2,rt,8-Yi(q),q%2?"#f4c090":t)}z(0,0,4,5,2,2,h)}),N=u("Kelp",z=>{z(0,0,0,2,1,10,s),z(1.5,.6,-2,3,1,4,"#679b45"),z(-2,.5,0,4,1,3,"#408f66"),z(1.5,.4,2,3,1,2,"#91a547")}),I=u("Driftwood",z=>{z(0,0,0,2,2,10,"#b58b5b"),z(.6,1,-1,1.3,1.7,6,h),z(2,0,-2,2,2,2,"#966143"),z(3,0,-3,1,1.5,3,"#c09a65"),z(-1,0,2,2,1.5,2,"#9e7148")}),O=u("Eelgrass",z=>{for(let q=-1;q<=1;q++)z(q*2.5,.4,0,1.8,1.2,6,q===0?"#547147":"#418260"),z(q*2.5+.8,.3,-3,1.5,1.2,3,q===1?"#85a050":"#78af55"),z(q*2.5-.9,.3,3,1.5,1.2,3,"#356f57");z(.8,1.6,-2,1.7,1,1.5,c)}),W=u("Fishing Float",z=>{z(0,0,0,7,3,7,r),z(0,3,0,7,2,7,t),z(0,5,0,5,2,5,"#d84231"),z(0,7,0,1,3,1,o),z(0,9,0,2,2,2,n)}),Y=u("Life Ring",z=>{for(const q of[-1,1])z(3.5*q,0,0,3,2.4,7,r),z(0,0,3.5*q,7,2.4,3,r),z(3.5*q,0,0,3.1,2.6,2,t),z(0,0,3.5*q,2,2.6,3.1,t)}),et=u("Dinghy",z=>{z(0,0,0,4,1,10,"#875c3d");for(const q of[-2,2])z(q,.5,0,1,1.4,9,s);z(0,.4,4,4,1,2,s),z(0,.4,-4,4,1,2,s);for(const q of[-2,1])z(0,1.2,q,3,.5,1,t)});return{lawn:[[m,d,x],[x,m,_,g],[_,p,g,v],[v,b,p],[v,b,E],[b,H],[b,H]],street:[[y,M,m],[m,T,M],[T,A,m],[S,A,P],[P,E,w],[U,w,P],[B,H]],sand:[[L,g,m],[L,g],[g,L,N],[N,b],[b,E,N],[b,E],[b,et]],water:[[N,m,I],[N,W,I],[W,N,I],[N,W,O],[W,Y,I,O],[W,Y,O],[et,W,I,O],[et,O,I],[et,O]]}}class qb{live=new Map;eaten=new Set;spare=[];obstacles=new Map;lastD=0;constructor(t){this.objects=Xb(t);for(const e of t.food){if(e.terrain||e.update||Yi(e.x)>38||Yi(e.z)>29)continue;const n=Ys(e.x)+Ys(e.z)*128;this.obstacles.has(n)||this.obstacles.set(n,[]),this.obstacles.get(n).push({x:e.x,z:e.z,r:kb(.62,.55*e.size)})}}busy(t,e,n){const s=Ys(t)+Ys(e)*128;for(let o=-128;o<=128;o+=128)for(let r=-1;r<=1;r++){const a=this.obstacles.get(s+r+o);if(a){for(const c of a)if((t-c.x)**2+(e-c.z)**2<(c.r+n)**2)return!0}}return!1}step(t,e){const n=t.player,s=n.d;if(!this.live.size&&s>13)return;for(const a of this.live.values())a.hidden=s>a.max,a.floatY!==void 0&&(a.y=a.floatY+a.size*.024*fp(t.t*1.6+a.ry));if(this.pitch===t.terrain.pitch&&Yi(s-this.lastD)<s*.05&&(n.x-this.x)**2+(n.z-this.z)**2<(.36*s)**2)return;const o=this.pitch!==t.terrain.pitch;this.x=n.x,this.z=n.z,this.lastD=s,this.pitch=t.terrain.pitch;const r=8.4*s;for(const[a,c]of this.live)c.dead&&this.eaten.add(a),(c.dead||s>c.max||s<c.min||(c.x-n.x)**2+(c.z-n.z)**2>r**2)&&(this.live.delete(a),c.hidden=!0,this.spare.push(c));if(!(s>13)&&!(s>=3.6&&Yi(n.x)+r<380&&Yi(n.z)+r<290))for(const{i:a,unit:c,spacing:l,c:f,s:h}of Wb){if(s<c*.51||s>c*4.12)continue;const u=(n.x*f+n.z*h)/l,d=(n.z*f-n.x*h)/l,m=r/l;for(let g=Ys(d-m);g<=Ys(d+m);g++)for(let x=Ys(u-m);x<=Ys(u+m);x++){const p=P0(x,g,a),_=(x+.1+(p&1023)*(.8/1023))*l,v=(g+.1+(p>>>10&1023)*(.8/1023))*l,b=_*f-v*h,y=v*f+_*h;if((b-n.x)**2+(y-n.z)**2>r**2)continue;const M=Yi(b)<37&&Yi(y)<28;if(M&&(a>=4||b*b+(y+8)**2<Gb[a]))continue;const T=a+"/"+x+"/"+g;if(this.eaten.has(T))continue;const A=this.live.get(T);if(A){o&&(A.y=t.terrain.surfaceAt(b,y,s),A.floatY!==void 0&&(A.floatY=A.y));continue}const S=c*(.8+.4*(p>>>20&255)/255),E=c*(3.25+.87*(p>>>28)/15),w=c*(.51+.18*(p>>>8&127)/127);if(s<w||s>E||M&&this.busy(b,y,S*.57))continue;const P=t.terrain.kindAt(b,y,s);if(P==="cloth"||P!=="water"&&(s>=3.6||a>6))continue;const U=P==="water"?"water":M||P==="grass"||P==="soil"?"lawn":P==="sand"?"sand":"street",B=U==="water";if(U==="street"&&(p&7)>(a>=4?3:5)||B&&a>=4&&(p&7)>(a>=6?3:5))continue;const H=this.objects[U][a],L=P0(g,x,13+a),{m:N,name:I}=H[L%H.length];if(this.live.size>=Vb)return;const O=this.spare.pop()||t.add(N,{size:S,onGround:!0});O.x=b,O.z=y,O.y=t.terrain.surfaceAt(b,y,s),O.floatY=B?O.y:void 0,O.ry=(L>>>12)*Hb/1048576,O.m=N,O.name=I,O.size=S,O.scale=S*1.13,O.radius=(B?.29:.24)*S,O.gain=B?a>=4?1.78:1.46:U==="street"?1.38:1.18,O.min=w,O.max=E,O.hidden=!1,O.dead=!1,this.live.set(T,O)}}}}const{floor:we,round:$b,sin:Wn,cos:Ms,abs:ze,min:hp,max:_s,log2:D0,PI:I0}=Math,L0=1e3,ji=0,ri=1,Kr=2,up=3,hl=4,Ya=5,ws=6,ys=7,ao=8,$h=9,Yb=[[],[],[15191189,15385486,15783069],[13211749,14200175,14727800],[9747307,9286500,10207089],[11255393,13875299,12110188],[5608283,6200165,5740904],[10267260,11581067,10923135],[9411965,9805961,10069118],[13754849,12901346,15265772]],jb=["","","Sand Dunes","Badlands","Meadow","Farmland","Woodland","Hillside Town","Foothills","Ice Shelf"];function qi(i,t,e){let n=Math.imul(i,739982445)^Math.imul(t,695872825)^Math.imul(e,1492356589);return n=Math.imul(n^n>>>16,2146121005),n=Math.imul(n^n>>>15,2221713035),((n^n>>>16)>>>0)/4294967296}const xa=(i,t,e)=>e+"/"+i+"/"+t,U0=(i,t,e)=>i+(t-i)*_s(0,hp(1,e));function Kb(i){let t=0;const e=()=>i.model(),n=yl({model:e,random:()=>qi(295,++t,15)});n.pine=e().box(0,.26,0,.13,.52,.13,8739898);for(let s=0;s<4;s++){const o=.69-s*.133;n.pine.box(0,.43+s*.23,0,o,.31,o,s%2?4619850:2976075).box(0,.57+s*.23,0,o*.71,.16,o*.71,5542231)}n.barn=e().box(-.09,.17,0,.56,.34,.67,11357493).box(-.09,.36,0,.65,.08,.76,5720387).box(-.09,.43,0,.49,.08,.76,6771789).box(-.09,.51,0,.32,.09,.76,9138016).box(-.09,.59,0,.16,.08,.76,9138016).box(-.09,.16,.344,.29,.32,.025,16772039).box(-.09,.13,.361,.23,.26,.031,7157805).box(.33,.27,-.2,.19,.54,.21,15260865).box(.33,.56,-.2,.23,.08,.25,8803138).box(.33,.63,-.2,.14,.07,.16,9590852),n.hut=e().box(0,.18,0,.81,.36,.66,13476461).box(0,.38,0,.94,.12,.74,6379342).box(0,.5,0,.68,.14,.74,7823960).box(0,.61,0,.36,.11,.74,7492936).box(-.25,.15,.34,.17,.29,.05,6766383).box(.17,.21,.34,.24,.16,.05,4219506).box(.23,.55,-.18,.14,.41,.12,10836289),n.cistern=e().box(0,.13,0,.45,.26,.44,5920344).box(0,.32,0,.74,.14,.73,6375489).box(0,.52,0,.71,.28,.7,10580820).box(0,.68,0,.74,.071,.73,7230537).box(0,.74,0,.64,.053,.63,9278861).box(0,.79,0,.42,.047,.41,11712937),n.grove=e();for(let s=0;s<5;s++){const o=.29*Wn(s*2.38),r=.32*Ms(s*2.38),a=.18+.16*qi(91,27,s);n.grove.box(o,.12,r,.08,.24,.08,7293229).box(o,a,r,.32,.23,.27,4354130).box(o-.02,a+.14,r,.22,.12,.19,6394450)}n.bluff=e();for(let s=0;s<6;s++){const o=2.4*s,r=s*.065,a=.25+.24*Ms(o*1.43),c=Ms(o)*r,l=Wn(o)*r;n.bluff.box(c,a*.5,l,.37,a,.35,8156259).box(c,a,l,.32,.13,.28,11969148).box(c,a+.09,l,.24,.08,.24,8557907)}n.buoy=e().box(0,.09,0,.78,.21,.72,11488053).box(0,.24,0,.58,.19,.53,15707204).box(0,.42,0,.36,.18,.33,14772792).box(0,.68,0,.14,.45,.12,15919306).box(0,.92,0,.24,.18,.2,3491411).box(0,1.05,0,.16,.14,.15,16764232),n.kelp=e();for(let s=0;s<8;s++){const o=.27*Ms(s*2.4),r=.31*Wn(s*2.4);n.kelp.box(o,.021,r,.31,.058,.14,s%2?5867617:3696729).box(o+.08,.05,r-.045,.079,.068,.068,13802065)}n.whale=e().box(0,.046,0,.84,.18,.33,3427682).box(.05,.14,0,.52,.11,.28,4743285).box(.38,.083,0,.23,.14,.27,3493218).box(-.36,.16,0,.08,.19,.09,3558492).box(-.5,.08,0,.25,.12,.13,3296610).box(-.61,.13,0,.14,.08,.38,3493473).box(.24,.29,0,.035,.25,.038,14479085).box(.215,.429,0,.12,.056,.067,13823216);for(const s of[-1,1])n.whale.box(.29,.105,s*.16,.12,.06,.07,15922140).box(-.06,.036,s*.195,.42,.036,.063,12179929);n.reef=e();for(let s=0;s<12;s++){const o=s*.535,r=Ms(o)*.37,a=Wn(o)*.31;n.reef.box(r,.012,a,.25,.046,.2,s%2?6403762:7061441),s>1&&s<10&&n.reef.box(r,.051,a,.17,.077,.14,s%3?15062438:8827760)}return n.foam=e().box(0,.003,0,.87,.012,.053,11526624).box(.17,.009,-.075,.39,.019,.082,8177357).box(-.31,.012,.097,.21,.017,.055,14805978),n}function Zb(i,t){if(t>=-2304&&t<2304&&i<2600&&i>-1e3)return ji;const e=i>=2600,n=t>=2304,s=t<-2304;if(!e&&!s&&!n&&i>-4100)return ri;const o=((i/88-122.43+180)%360+360)%360-180,r=37.77-t/111;if(r>78||r<-71)return $h;if(!e&&ze(t)<2970&&ze(t)>=2304&&i>-2200){const c=s?U0(-434,-1820,(-2304-t)/666):U0(1340,2450,(t-2304)/666);if(i<c)return ri;if(i<c+37)return Kr}else if(!Ge(o,r)&&!(e&&i<2780&&ze(t)<2304))return ri;const a=Wn(i*.009+t*.006)+Ms(i*.016-t*.003)+Wn(t*.024);return ze(r)>65?$h:ze(r)>51?a>.8?ao:ws:r>14&&r<33&&i>0&&i<3600?a>1.1?ao:up:a>1.56?ao:a>.62?ws:a<-1.56?ys:a<-.52?Ya:hl}function Jb(i,t,e){const n=94*Wn(t*.0027)+55*Ms(t*.0051);if(t>=-4340&&t<4079){let o;if(t>=-2640&&t<1960?o=e[we((t+2640)/230)]??4100:t<-2640?o=3100+.26*(t+2640)+n:o=3730-.18*(t-1960)+n,i<o)return t<-2040&&i>-4610?ji:i<-2530?ri:ji}else{const o=t<0,r=o?-4340-t:t-4079,a=(o?-4420-.33*r:-2340+.21*r)+n+161*Wn(r*67e-5);if(i<a)return ri;if(i<a+78)return Kr;const c=o?-1090+.32*r+130*Wn(t*.00167):-130+.39*r,l=o?2680-.29*r+n:3380-.086*r+n;if(i>c&&i<l)return ri;if(ze(i-c)<48||ze(i-l)<48)return Kr}const s=Wn(.0019*i-48e-5*t)+.66*Ms(.00205*t)+.39*Wn(.0045*i+.00278*t);return i>5450&&i<9950&&ze(t)<9200?s>.18?ws:ao:t<-4300&&i<400?s>1?ao:ws:s>1.45?ao:s>.42?ws:s<-1.24?Ya:s<-.36?hl:ys}function Ff(i,t,e,n){return e&&t<10?n<.25?["bluff","Boulders"]:["pine","Pine"]:e&&t<45?i===ys||i===Ya?n<.63?["hut","Cottage"]:["barn","Barn"]:n<.32?["pine","Redwood"]:n<.68?["grove","Cypress Grove"]:["bluff","Outcrop"]:i===$h?["mountain","Ice Field"]:i===Kr?["bluff","Sea Cliffs"]:i===ao?n<.66?["mountain","Mountain Range"]:["forest","Forest"]:i===ws?n<.77?["forest","Redwood Grove"]:["bluff","Outcrop"]:i===Ya?n<.77?["vineyard","Vineyard"]:["barn","Dairy Farm"]:i===ys?n<.81?["town","Town"]:["metro","City"]:i===up?n<.75?["mesa","Desert Mesa"]:["bluff","Sandstone"]:n<.47?["vineyard","Farmland"]:n<.66?["town","Village"]:["grove","Grove"]}function Qb(i,t,e){return e<.4?["foam","Whitecap"]:t&&i<7?e<.72?["kelp","Giant Kelp"]:["buoy","Channel Buoy"]:t&&i<42?e<.48?["whale","Whale"]:e<.76?["kelp","Kelp Bed"]:["bluff","Sea Stack"]:e<.52?["reef","Reef"]:e<.53&&t&&i<175?["lighthouse","Lighthouse"]:e<.63?["island","Islet"]:e<.76?["bluff","Sea Stack"]:["fog","Fog Bank"]}class tM{tiles=new Map;props=new Map;empty=new Set;split=new Set;constructor(t,e){this.local=e===0,this.coastal=t.coastal,this.base=this.local&&!this.coastal?256:96e3,this.offset=this.local&&!this.coastal?0:26e5,this.sea=t.groundY,this.art=Kb(t),this.east=[];const n=t.height;if(this.outlines=[],this.local){const s=new Set(["East Bay","Marin Headlands","Daly City","Angel Island","Treasure Island"]);for(const o of t.entities)if(s.has(o.name)){const r=[];for(const a of o.m.parts)if(a.y<0&&a.c===230){const c=o.x+a.x+a.a*.5;r.push([o.x+a.x-a.a*.5,c]),o.name==="East Bay"&&this.east.push(c-118),r.length===1&&this.outlines.push({start:o.z+a.z-115,bands:r,e:o})}}}t.height=(s,o)=>{if(this.coastal&&(Math.abs(s)>2450||o>2469||o<-1300))return t.terrain?.surfaceAt(s,o,t.player.d)??0;const r=this.surface(s,o);return r!==void 0?r:this.local&&t.terrain&&this.bandAt(s,o)?t.terrain.surfaceAt(s,o,t.player.d):n(s,o)}}bandAt(t,e){if(!(t<1700&&e>=-2040&&e<2469))for(const{start:n,bands:s,e:o}of this.outlines){const r=s[we((e-n)/230)];if(r&&t>=r[0]&&t<r[1])return o}}zone(t,e){return this.local&&!this.coastal?Jb(t,e,this.east):Zb(t/L0,e/L0)}landAt(t,e){const n=this.surface(t,e);return n===void 0?void 0:n!==this.sea}surface(t,e){const n=this.zone(t,e);if(n===ji)return;if(n===ri)return this.sea;const s=this.owner(t,e);if(s){if(!s.e||s.e.dead)return this.sea;const o=we((t-s.x)/s.step),r=we((e-s.z)/s.step);return s.tops[o+r*4]??this.sea}return this.gone(t,e,this.base)?this.sea:this.height(n,t,e)}gone(t,e,n){if(!this.empty.size)return!1;for(let s=n;s<=this.base*32;s*=2)if(this.empty.has(xa(we((t-this.offset)/s),we(e/s),s)))return!0;return!1}height(t,e,n){return!this.local||t===Kr?0:$b((t===ao?31:t===ws?19:t===ys?3:6)*(.99+.51*Wn(e*.0018)+.48*Ms(n*.0025)))}owner(t,e){for(let n=this.side;n>=this.base;n/=2){const s=this.tiles.get(xa(we((t-this.offset)/n),we(e/n),n));if(s)return s}}clear(t){this.empty.add(t.id);let e=t.i,n=t.j;for(let s=t.side*2;s<=this.base*32;s*=2)e=we(e/2),n=we(n/2),this.split.add(xa(e,n,s))}parcel(t,e,n,s,o){const r=xa(e,n,s);if(s>this.base&&this.split.has(r)){for(let p=0;p<2;p++)for(let _=0;_<2;_++)this.parcel(t,2*e+_,2*n+p,s/2,o);return}const a=this.tiles.get(r);if(a){o.set(r,a);return}const c=this.offset+e*s,l=n*s,f=s/4,h={id:r,i:e,j:n,x:c,z:l,side:s,step:f,tops:[]};if(o.set(r,h),this.gone(c,l,s))return;const u=[],d=t.model();let m=0,g=hl;for(let p=0;p<4;p++)for(let _=0;_<4;_++){const v=c+(_+.5)*f,b=l+(p+.5)*f,y=this.zone(v,b);if(y===ji||y===ri)continue;const M=this.height(y,v,b),T=qi(e*4+_,n*4+p,775),A=Yb[y][we(T*3)];h.tops[p*4+_]=M,u.push([_,p,y,M,A]),(m++===0||_===2&&p===2)&&(g=y)}if(!m)return;if(s>this.base&&m<16){o.delete(r);for(let p=0;p<2;p++)for(let _=0;_<2;_++)this.parcel(t,2*e+_,2*n+p,s/2,o);return}for(const[p,_,v,b,y]of u){const M=(p-1.5)*f,T=(_-1.5)*f;if(d.box(M,(b+this.sea)/2,T,f,b-this.sea,f,y),v===ys||v===Ya){const A=v===ys?6317946:14794632,S=this.local?.04:4;d.box(M-f*.43,b,T,f*.087,S,f,A),v===ys&&d.box(M,b,T+f*.43,f,S,f*.087,A)}}const x=s*(.49+.17*qi(e,n,72))*_s(.43,Math.sqrt(m/16));h.e=t.add(d,{x:c+s/2,z:l+s/2,size:x,radius:.18*x,terrain:"land",name:jb[g],children:[],gain:.17}),t.terrain.addSource(h.e),h.size=x}objects(t,e,n,s,o){const r=new Map,a=s*11.5;for(let c=0;c<3;c++){const l=o*2**c,f=we((e-a)/l),h=we((e+a)/l),u=we((n-a)/l),d=we((n+a)/l);for(let m=u;m<=d;m++)for(let g=f;g<=h;g++){const x=qi(g,m,l);if(x>(c===2?.32:.54))continue;const p=(g+.24+.52*qi(g,m,l+1))*l,_=(m+.24+.52*qi(g,m,l+2))*l;let v=this.zone(p,_);const b=l*(.31+.296*qi(g,m,l+4)),y=this.coastal&&v===ji&&(ze(p)>4400||_<-4340||_>=4079);if(y){if(s>2900||x>.25||_s(ze(p-e),ze(_-n))>7*s||t.offices?.some(O=>Math.abs(p-O.x)+Math.abs(_-O.z)<O.scale+b*.58))continue;if(t.terrain.waterAt(p,_,s))v=ri;else if(b>48&&Wa(p,_,b*.5))continue}else if(v===ji){if(!this.local||s>94||x>.21||b>46||_s(ze(p-e),ze(_-n))>8.5*s)continue;const O=this.bandAt(p,_);if(!O||O.dead)continue}const M="p"+xa(g,m,l);if(this.empty.has(M))continue;const T=this.props.get(M);if(T?.dead){this.empty.add(M);continue}if(v===ji&&T?.pitch===t.terrain.pitch){r.set(M,T);continue}const A=v>=Kr?this.owner(p,_):null,S=qi(g,m,l+3);let E,w;if(v===ji){if(E=t.terrain.surfaceAt(p,_,s),E<=0&&!y)continue;const O=t.terrain.kindAt(p,_,s)==="grass",W=y&&Wa(p,_,12e3)?ws:O?hl:ys;w=y&&b>48?Ff(W,b,!0,S):O?Ff(ws,hp(b,40),!0,S):S<.68?["cistern","Water Tower"]:["hut","Rooftop Shed"]}else if(v===ri)E=this.sea,w=Qb(b,this.local,S);else{if(E=this.surface(p,_),!A?.e||E===this.sea)continue;w=Ff(v,b,this.local,S)}const[P,U]=w,B=this.art[P],H=P==="fog"?E+.43*b:E,L=(P==="foam"?.17:P==="town"||P==="metro"?0:2*I0)*qi(g,m,l+5),N=P==="foam"?.035:v===ri?.31:.49,I=T||t.add(B,{x:p,z:_,ry:L,size:b,scale:b*1.08,name:U,gain:N,radius:.21*b});I.y=H,v===ji&&(I.m=B,I.name=U,I.pitch=t.terrain.pitch,I.localProp=!0),v===ri?(I.floatY=H,I.phase=S*I0*2,I.rock=P==="fog"?.047:P==="foam"?.014:.023):A&&(A.e.children.push(I),A.e.size=_s(A.e.size,b)),r.set(M,I)}}return r}step(t,e){const{x:n,z:s,d:o}=t.player,r=o*14.5,a=this.local?1700:96e4;if(!this.tiles.size&&_s(ze(n),ze(s))+r<a)return;const c=this.base*2**_s(0,we(D0(o*3/this.base))),l=2**we(D0(_s(o,4)*1.65));if(c!==this.side||l!==this.spacing||ze(n-this.x)+ze(s-this.z)>.96*o||o>this.d*1.12){this.side=c,this.spacing=l,this.x=n,this.z=s,this.d=o;const f=new Map,h=new Set;for(const d of this.tiles.values())d.e?.dead&&this.clear(d),d.e&&(d.e.children.length=0,d.e.size=d.size);if(_s(ze(n),ze(s))+r>=a){const d=we((n-r-this.offset)/c),m=we((n+r-this.offset)/c),g=we((s-r)/c),x=we((s+r)/c);for(let p=g;p<=x;p++)for(let _=d;_<=m;_++)this.parcel(t,_,p,c,f)}for(const[d,m]of this.tiles)m.e&&!f.has(d)&&(t.terrain.removeSource(m.e),h.add(m.e));this.tiles=f;const u=f.size&&o>=3.6?this.objects(t,n,s,o,l):new Map;for(const[d,m]of this.props)u.has(d)||(m.dead&&this.empty.add(d),h.add(m));this.props=u,t.retire(h)}for(const f of this.props.values())!f.dead&&f.rock&&(f.y=f.floatY+f.size*f.rock*Wn(t.t*1.4+f.phase))}}function Bc(i,t){return e=>{if(e.region=t,i(e),t===0&&(e.coastal=!0,ap(e,!0)),t<2&&Hp(e,t),e.places=e.food.filter(n=>n.breakable||n.destination),t<=1){const n=new tM(e,t),s=t===0?new qb(e):null;e.explore={step(o,r){n.step(o,r),s?.step(o,r)}}}e.response=new Ob(e,t)}}const rs=[[Bc(xv,0),.04,2500,"The Picnic"],[Bc(ap,1),2500,175e3,"Pacific Coast"],[Bc(Ab,2),175e3,22e5,"World Tour"],[Bc(mb,3),22e5,13927e5,"Outer Space"]];function Yh(i,t){const{x:e,z:n,d:s}=i.player,o=rs[t][3];if(i.escape?.elapsed>=gn)return rs[3][3];for(const r of i.places){if(r.dead||s<r.min||s>r.size*1.12||!r.m.parts.length)continue;if((i.globe?i.globe.distanceSquared(i.player,r):(e-r.x)**2+(n-r.z)**2)<(.43*r.m.extent*r.scale)**2)return r.name.split(" · ")[0]}if(t<=1){const r=i.offices?.find(a=>!a.dead&&Math.hypot(e-a.x,n-a.z)<.68*a.scale&&s<2*a.scale);return r?r.locality:Math.abs(e)<2450&&n>-1370&&n<2350?s>=4||Math.abs(e)>40||Math.abs(n)>31?"San Francisco":Math.hypot(e,n+8)>2?"Alamo Square":o:e<-62e4||(e<-2450||n>57e3)&&i.terrain.waterAt(e,n,s)?"Pacific Ocean":n>3e4&&n<72500&&e>9e3&&e<59e3?"South Bay":n>2300&&n<40500&&e>-7900&&e<18e3&&!i.terrain.waterAt(e,n,s)?"The Peninsula":Math.abs(e)<21500&&Math.abs(n)<34e3?i.terrain.waterAt(e,n,s)?"San Francisco Bay":e>2600?"East Bay":n<-2e3?"North Bay":"San Francisco":Math.hypot(e-207e3,n+144e3)<52e3?"Lake Tahoe":Math.hypot(e-247e3,n-4e3)<56e3?"Yosemite":e>115e4?"North America":"Pacific Coast"}if(t===2){const r=Si(n,0),a=Ds*.25,c=Math.abs(r)>a,l=-(c?Math.sign(r)*2*a-r:r)/ns,f=Si(e+(c?2*a:0),0)/ns;return l>70?"Arctic":l<-70?"Antarctica":Ge(f,l)?f<-34?l>12?"North America":"South America":f>108&&l<-9?"Oceania":f<47&&l<36?"Africa":f<53?"Europe":"Asia":l<-55?"Southern Ocean":f<-90||f>135||f<-67&&l<12?"Pacific Ocean":f>22?"Indian Ocean":"Atlantic Ocean"}return i.earth?.dead?s>4e8?"Solar Corona":"The Void":Math.hypot(e,n)>365e5?"Deep Space":o}function eM(i,t,e){const n=t.player,[s,o]=i.globe?G0(n.x,n.z):[77e5,0];Object.assign(i.player,{x:s,z:o,d:n.d,vx:0,vz:0}),i.mass=n.d**3;for(const[r,a]of t.pairs)r.dead&&(a.dead=!0);i.step(0,0,e),i.player.vx=n.vx,i.player.vz=n.vz,i.mass=t.mass,i.earth&&(i.facing=nl(t),i.chart=t.globe.grid,i.earth.ry=0,i.earth.epoch=i.t)}function jh(i,t){if(i.region===0)return i;const e=i.region+1;if(!(e>=rs.length)){if(!i.next){const[n,,s]=rs[e];i.next=new Y0(n,i.player.d,s);const o=new Map;for(const r of i.food)r.destination&&o.set(r.name,r);i.pairs=[];for(const r of i.next.food)if(r.coast&&o.has(r.name)){const a=o.get(r.name);r.m=a.m,i.pairs.push([a,r])}}if(eM(i.next,i,t),t&&i.started&&i.globeContact){const n=i.next;n.onEat=i.onEat,n.collect(),i.mass=n.mass;for(const[s,o]of i.pairs)o.dead&&(s.dead=!0)}return i.next}}function nM(i,t,e=t){if(i.region===0||i.region>=rs.length-1)return;const n=i.player.d/i.end,s=i.region===1;if(n<(s?.27:.68))return;if(!s){if(i.started&&n>=Z5){const l=i.escape;i.escape=J5(l?l.elapsed+e:0,l?.diameter??i.player.d),i.blend=i.escape.reveal,i.finished=i.escape.elapsed>=Tr}jh(i,t);return}const o=Go((n-.32)/.68,0,1),r=o*o*(3-2*o);i.globeContact=r>=.62,i.started&&i.globeContact&&(i.crossing=Math.min(1,(i.crossing||0)+t/4.5),i.departure=i.crossing**2*(3-2*i.crossing)),i.blend=1-(1-r)*(1-(i.departure||0)),i.blend>=1&&(i.finished=!0),jh(i,t);const a=i.next.player.z*(2*Math.PI/Ds),c=Math.max(.26,Math.abs(Math.cos(a)));i.mx=1+i.blend*(c*ns/88e3-1),i.mz=1+i.blend*(ns/111e3-1)}function iM(i,t,e,n){const s=Math.min(.09,n)*(i.escape?.speed??1),o=Math.max(1,Math.ceil(s*36));i.terrain&&(i.terrain.dug=0);for(let r=0;r<o;r++)i.step(t,e,s/o);return nM(i,s,n),s}function sM(i,t){const[e,n,s]=rs[i];if(!t)return new Y0(e,n,s);if(t.region===0&&i===1)return t.finished=!1,t.end=s,t.region=t.response.region=1,t;const o=jh(t,0);return o.started=t.started,o}const oM={play:"M3 1h3v2h3v2h3v2h3v2h-3v2H9v2H6v2H3z",pause:"M3 2h4v12H3zm7 0h4v12h-4z",sound:"M1 6h3V4h2V2h2v12H6v-2H4v-2H1zm9-1h2v6h-2zm2-3h2v2h-2zm2 2h2v8h-2zm-2 8h2v2h-2z",muted:"M1 6h3V4h2V2h2v12H6v-2H4v-2H1zm9-1h2v2h2V5h2v2h-2v2h2v2h-2V9h-2v2h-2V9h2V7h-2z",settings:"M6 0h4v2h2V1h2v1h1v2h-1v2h2v4h-2v2h1v2h-1v1h-2v-1h-2v2H6v-2H4v1H2v-1H1v-2h1v-2H0V6h2V4H1V2h1V1h2v1h2zM6 5h4v1h1v4h-1v1H6v-1H5V6h1z",close:"M2 1h2v2h2v2h4V3h2V1h2v1h1v2h-2v2h-2v4h2v2h2v2h-1v1h-2v-2h-2v-2H6v2H4v2H2v-1H1v-2h2v-2h2V6H3V4H1V2h1z",gamepad:"M2 3h2V2h5v1h4V2h5v1h2v3h1v4h1v4h-4v-1h-2v-2H6v2H4v1H0v-4h1V6h1zM5 4v2H3v2h2v2h2V8h2V6H7V4zm9 3v2h2V7zm3-2v2h2V5z",home:"M7 1h2v1h2v2h2v2h2v2h-2v7H9v-5H7v5H3V8H1V6h2V4h2V2h2z",retry:"M1 2h2v3h1V3h2V2h6v1h2v2h1v7h-2v2h-2v1H5v-2H3v-2h3v1h5v-1h1V6h-1V5H7v1H5v1h3v2H1Z",fullscreen:"M1 2h6v2H3v3H1zm8 0h6v5h-2V4H9zM1 9h2v3h4v2H1zm12 0h2v5H9v-2h4z",pin:"M5 1h6v1h2v2h1v6h-2v2h-2v2H9v2H7v-2H6v-2H4v-2H2V4h1V2h2zM6 5h4v4H6z",check:"M1 7h2v2h2v2h2V9h2V7h2V5h2V3h2v4h-2v2h-2v2H9v2H7v2H5v-2H3v-2H1z"},Yo=i=>'<svg aria-hidden="true" viewBox="0 0 '+(i==="gamepad"?"22":"16")+' 16"><path fill="currentColor" fill-rule="evenodd" d="'+oM[i]+'"/></svg>',rM={B:"M0 0H8V1H9V5H8V6H9V10H8V11H0Z M3.2 2.4V4.3H5.8V2.4Z M3.2 6.7V8.6H5.8V6.7Z",A:"M0 11V2H1V1H2V0H7V1H8V2H9V11H5.8V8H3.2V11Z M3.2 3V5.4H5.8V3Z",Y:"M0 0H3.3V4H5.7V0H9V5H8V6H7V7H6.15V11H2.85V7H2V6H1V5H0Z",C:"M1 0H8V1H9V4H5.8V2.8H3.2V8.2H5.8V7H9V10H8V11H1V10H0V1H1Z",R:"M0 0H8V1H9V6H7.8V7H8.6V8.7H9.5V11H5.8V9.1H5V7.4H3.2V11H0Z M3.2 2.6V4.9H5.8V2.6Z",U:"M0 0H3.2V8.2H5.8V0H9V10H8V11H1V10H0Z",S:"M1 0H9V2.7H3.2V4H8V5H9V10H8V11H0V8.25H5.8V6.88H1V5.9H0V1H1Z",H:"M0 0H3.2V4H5.8V0H9V11H5.8V7H3.2V11H0Z"};function aM(){return`<svg viewBox="-.2 -.2 79 12.8" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill-rule="evenodd">
    <defs><g id="face">${Array.from("BAYCRUSH",(t,e)=>'<path d="'+rM[t]+'" transform="translate('+e*9.92+' 0)"/>').join("")}</g></defs>
    <g fill="#382e27">
      <use href="#face" y="1.33"/>
      <use href="#face" y="1"/>
    </g>
    <g fill="#a68564">
      <use href="#face" y=".98"/>
      <use href="#face" y=".55"/>
    </g>
    <use href="#face" y=".15" fill="#e3cfaa"/>
    <use href="#face" fill="#fff4d9"/>
    <path fill="#e7d6b9" d="M2 9h1v2H2zm8 0h1v1h-1zM27 1h.9v.8H27zm5 8h1v1.9h-1zM50 0h1v1h-1zm17 6h1v1h-1zM76 10h1v1h-1z"/>
  </svg>`}const{sin:Ee,cos:zi,PI:cM,abs:Hr,floor:yi,round:z0,max:Rr,min:Cl,sqrt:lM}=Math,Gn=[-1,1],fM=i=>Rr(0,Cl(1,i)),Er=(i,t,e)=>i+(t-i)*e,hM=new xo;function Yc(i,t){const e=new pu(hM,t,i);e.frustumCulled=!1,e.instanceColor=new Fo(new Float32Array(3*i),3);const n=e.instanceColor.array,s=e.instanceMatrix.array;e.count=0;function o(a,c,l,f,h,u,d,m=0,g=1){const x=e.count++,p=x*16,_=x*3,v=zi(m),b=Ee(m);s[p]=v*f,s[p+2]=-b*f,s[p+5]=h,s[p+8]=b*u,s[p+10]=v*u,s[p+12]=a,s[p+13]=c,s[p+14]=l,s[p+15]=1,n[_]=(d>>16)*g/255,n[_+1]=(d>>8&255)*g/255,n[_+2]=(d&255)*g/255}function r(){for(const a of[e.instanceMatrix,e.instanceColor])a.clearUpdateRanges(),a.addUpdateRange(0,e.count*a.itemSize),a.needsUpdate=!0}return{mesh:e,box:o,flush:r}}const wl=`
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
`;function uM(i){const t=new an({uniforms:i,depthWrite:!1,vertexShader:`
      varying vec3 ray;
      void main(){
        ray=vec3(position.x/projectionMatrix[0][0],position.y/projectionMatrix[1][1],-1.)*mat3(viewMatrix);
        gl_Position=vec4(position.xy,1.,1.);
      }
    `,fragmentShader:wl+`
      varying vec3 ray;
      void main(){
        vec3 d=normalize(ray);
        vec3 color=daylight(d);
        vec2 cell=floor((d.xy-sun.xy)*410.+.5)/410.;
        color=mix(color,vec3(1.,.999,.822),step(length(cell),.0215));
        color+=vec3(.19,.21,.16)*exp(-length(d-sun)*36.);
        gl_FragColor=vec4(color,1.);
      }
    `}),e=new Ke(new Zo(2,2),t);return e.frustumCulled=!1,e.renderOrder=99,e}const F0=`
  varying vec3 vWorld, vNormal, vColor;
  void main(){
    vWorld=(instanceMatrix*vec4(position,1.)).xyz+modelMatrix[3].xyz;
    vNormal=normalize(mat3(instanceMatrix)*normal);
    vColor=instanceColor;
    gl_Position=projectionMatrix*viewMatrix*vec4(vWorld,1.);
  }
`,dp=`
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
`,dM=wl+dp+`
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
`,pM=wl+`
  varying vec3 vWorld, vNormal, vColor;
  void main(){
    vec3 d=normalize(vWorld-cameraPosition);
    float f=glow(d);
    vec3 sky=daylight(d);
    vec3 cloud=vColor+vec3(.18,.103,.062)*f+vec3(.095,.09,.08)*vNormal.y;
    cloud+=vec3(.29,.204,.09)*pow(f,5.);
    gl_FragColor=vec4(mix(sky,cloud,.69),1.);
  }
`;function mM(i){const t=new an({uniforms:i,vertexShader:`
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
    `,fragmentShader:wl+dp+`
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
    `}),{box:e,mesh:n}=Yc(19500,t),s=jn(671);for(let o=83;o<2240;){const r=(o+133)**2*41e-6,a=(o+50)*.009;for(let c=-77;c<77;c++)e((c+.5)*a,-1.03,-o-r*.5,a,2,r,yi(s()*16777215));for(const c of Gn){let l=77*a;for(let f=0;f<13;f++){const h=a*(1+f*.61);e(c*(l+h*.5),-1.03,-o-r*.5,h,2,r,yi(s()*16777215)),l+=h}}o+=r}return n}const Ru=.323,N0=zi(Ru),O0=Ee(Ru);function pp(i){return(t,e,n,s,o,r,a,c=1)=>i(108+t*N0+n*O0,e,-365-t*O0+n*N0,s,o,r,a,Ru,c)}const un=12865845,$e=9845548,B0=15693378,k0=7154212,de=46,H0=178,ga=553;function xM(i,t){const e=pp(i);function n(s){const o=s>0?s/267:s<-ga?(-ga-s)/230:-s/ga;return s>0||s<-ga?H0-124*(2*o-o*o):H0-466*o*(1-o)}for(const s of Gn){const o=s*18.8;for(let r=-782;r<263;r++){const a=n(r),c=n(r+1);e(o,(a+c)/2,r+.5,2.12,Hr(a-c)+2.09,1.01,un,.92+t()*.095)}for(let r=-775;r<260;r+=9.75){const a=n(r);e(o,(a+de)/2,r,.49,a-de,.55,$e),e(o,a,r,2.5,2.5,.97,$e),e(o,de+.53,r,1.17,2.7,1.1,un)}}e(0,de-1.5,-260,35,2.9,1050,6837843),e(0,de-.22,-260,31.7,.45,1050,4802634),e(0,de+.43,-260,.54,.91,1050,13743749);for(const s of Gn){e(s*16.9,de+.26,-260,2.92,.56,1050,12165250),e(s*15.32,de+.5,-260,.28,1,1050,$e),e(s*14.87,de+.014,-260,.22,.05,1050,14864300);for(let o=1;o<=2;o++)for(let r=-782;r<263;r+=11)e(s*(.23+o*4.83),de+.012,r,.19,.047,5.4,14866623);for(const o of[de-7.4,de-1,de+1.7])e(s*18.18,o,-260,.86,o>de?.32:1.19,1050,un);for(let o=-778;o<262;o+=6){e(s*18.07,de-2.98,o,.82,9.5,.61,$e);for(let r=0;r<5;r++)e(s*18,de-6.68+r*1.14,o+.52+r*1.2,.64,1.92,1.33,$e)}for(let o=-753;o<259;o+=31)e(s*15.52,de+3.91,o,.31,7.91,.31,un),e(s*14.35,de+7.88,o,2.59,.32,.35,$e),e(s*13.47,de+7.67,o,1.22,.27,.62,16768921)}for(let s=0;s<2;s++){const o=-ga*s;for(let r=0;r<5;r++){e(0,3.65,o,76-7*r,8,20+r*7,10984068),e(0,.9,o,76.7-7*r,3,20.6+r*7,6314067),e(0,7.98,o,73-7*r,.84,18+r*7,13286304);for(const a of Gn)for(let c=0;c<4;c++){const l=.88+.11*((c*7+r*5)%9)/8;e((36.15-3.5*r)*a,3.84+c*.91,o+10.14+r*3.5,2.88,.9,.34,10984068,l)}}e(0,12,o,63,8,26,12692104),e(0,14.5,o,59,7,21,9863532),e(0,17,o,62,2.5,23,14269589),e(0,10.48,o,63.34,.33,26.64,9404011),e(0,14.85,o,59.32,.36,21.39,7825493);for(let r=-7;r<=7;r++)e(4.14*r,12,o+13.03,4.08,2.69,.11,12692104,.93+.075*Ee(r*4)),e(4.14*r,9.26,o+13.02,4.08,1.62,.11,12692104,.92+.052*zi(r*2));for(const r of[-14.76,-9.9])e(r,10.23,o+13.6,.35,11.54,.43,6837314),e(r,15.97,o+12.33,.35,.34,2.92,6837314);for(let r=0;r<10;r++)e(-12.33,5.18+r*1.15,o+13.81,4.99,.27,.32,9594442);for(let r=0;r<38;r++){const a=18*Ee(r*1.73);e(a,.46,o+25.2+2*Ee(r*2.67),1+2*zi(r*.24)**2,.31,1.21,11388087)}for(const r of Gn){const a=r*21.6;e(a,35,o,12.8,35,18,$e);for(const c of Gn)e(a+c*5.4,34.5,o+8.68,2.2,33,1.2,un,.87),e(a+c*5.4,20.5,o+9.23,2.4,4.5,.35,k0),e(a+c*1.58,35,o+9.18,1.46,34,.38,un,.81),e(a-6.4,34,o+c*6.8,.78,33,4,un);for(let c=0;c<6;c++)e(a,18.6+5.4*c,o,13.53,.31,19.12,$e),e(a-6.47,20.6+5.4*c,o+3.3*zi(c*4.51),.24,2.31,3,$e,.92);for(let c=0;c<4;c++){const l=11.8-.73*c,f=17+40*c;e(a,f+20,o,l,40,15-.48*c,un);for(const h of Gn)e(a+h*(l/2-.84),f+20,o,1.62,40,16.2-.46*c,un),e(a+h*(l/2-.38),f+20,o+8.11-.23*c,.72,40,.23,B0,.86),e(a+h*1.42,f+20,o+7.57-.24*c,.73,40,.42,$e),e(a+h*l*.5,f+20,o-3.7,.61,40,1.74,$e);for(let h=0;h<16;h++){const u=f+1.25+2.5*h,d=(t()-.5)*(l-4);e(a+d,u,o+7.54-.24*c,1.18+2.2*t(),2.5,.12,un,.88+t()*.22),e(a-l*.5,u,o+(t()-.5)*8,.28,2.5,1.61+2*t(),un,.84+t()*.29)}e(a,f+.18,o,l+.22,.47,15.49-.48*c,$e)}e(a,175,o,11.1,6,14.9,un),e(a,178.6,o,9.6,2,13,$e),e(a,180,o,7.9,1.4,10,un),e(a,181.5,o,1.1,2.5,1.1,k0),e(a,183,o,1.15,.95,1.15,16747106),e(a+r*1.5,183,o-4,.25,7,.25,7030066)}for(const r of[37,74,99,124,149,171]){e(0,r,o,38,5.9,8.97,$e),e(0,r+.2,o+4.49,38,4.6,.59,un),e(0,r+2.74,o,38,.89,10.83,B0,.83),e(0,r-2.82,o,38,1.23,10.33,$e);for(const a of Gn)for(let c=0;c<4;c++)e((11.52+c*1.52)*a,r-3.42-c*1.27,o,2,1.41,8.83,$e),e((12.91+c*1.45)*a,r+3.45+c*1.05,o,1.83,1.2,8.89,un);for(let a=-5;a<=5;a++)e(a*2.81,r,o+4.96,.24,4.7,.32,$e)}}}function gM(i,t){for(const[e,n,s,o,r,a]of[[-1200,982,-3300,1460,225,53],[-308,1012,-3800,955,155,31],[1410,882,-3300,1350,251,57],[2300,542,-3590,1440,155,45],[-458,514,-3030,1140,103,35],[-1320,339,-3570,2270,98,51],[366,265,-3e3,1300,64,45],[1082,364,-3500,500,52,18]])for(let c=0;c<a;c++){const l=t()-.5,f=t(),h=zi(l*cM),u=e+l*o,d=n+yi((f*h*.98-.37)*r/14)*14,m=o*(.06+.26*t());i(u,d,s+80*t(),m,12+r*(.07+.16*t()),77+t()*201,f<.35?12295564:f<.72?14792345:15979434),c%4===0&&i(u+m*.13,d-28,s+198,m*.23,9,32,15848621)}}function _M(i,t){for(let e=0;e<4;e++){const n=-2410+e*253;for(let s=-85;s<=85;s++){const o=35*s,r=Ee(s*.17+e*2)+.48*zi(s*.31-e)+.25*Ee(s*.61+e*2),a=Rr(24,z0((192-39*e+r*(41-5*e)+13*t())/9)*9);i(o,a/2,n+38*t(),35.04,a,152,[7172729,4609385,3754331,3360338][e])}}for(let e=-72;e<=79;e++){const n=e*20,s=-1250-96*zi(e*.065)+80*Ee(e*.17),o=15+Rr(0,130*Math.exp(-((n+199)**2)/95e3)+78*Math.exp(-((n-580)**2)/49200));i(n,o*.47,s-90,20.1,o,210,5726290);for(let r=0;r<3;r++){const a=z0(o*(.86-.35*r)/4)*4,c=s+38*r;i(n,a/2,c,20.1,a,49,5399380);for(let l=0;l<2;l++){const f=[12756620,13483166,11576721,9078397,10519664][yi(t()*5)];i(n+10*l-5,a+3,c+14,9,7+9*t(),18,f)}}}for(let e=0;e<216;e++){const n=t()*771-147,s=-1440+t()*280,o=39+Rr(0,1-Hr(n-215)/395)*(t()*117+8),r=13+t()*21,a=[10922928,7964820,6256510,13154986,14207933,5925244][yi(t()*6)];i(n,o/2,s,r,o,r,a),i(n-1,o+2,s,r*.74,5,r*.72,8491160);for(let c=26;c<o;c+=11)i(n,c,s+r*.5,r*.92,3,.65,4873062)}for(let e=0;e<28;e++){const n=46-e*1.54;i(64,39+e*6.32,-1129,n,6.44,n,14142384),e<21&&i(64,39+e*6.32,-1129,n+.12,1.83,n+.12,10132891)}for(const e of Gn)i(64+e*13,92,-1129,8,85,15,13548714);for(let e=0;e<28;e++){const n=52-(e/28)**3*20;i(184,28+7.3*e,-1160,n,7.4,n*.74,5601421),i(184,28+7.3*e,-1160,n*.74,7.4,n,6652047),i(184,31+7.3*e,-1160,n*.78,1.52,n+.8,12830403)}for(let e=-12;e<=11;e++){const n=-163+e*9,s=115-Hr(e)*6+Ee(3*e)*4;i(n,s*.5,-1111,9.13,s,64,6450003),i(n,s,-1091,8.8,12,16,4541758),i(n,s*.32,-1062,9.15,s*.64,37,8683881),i(n,s*.64+5,-1053,7.95,10,14,12494479)}i(-163,140,-1102,13,62,14,15258549),i(-163,166,-1102,17,8,19,11771783),i(-163,172,-1102,18,4,19,15981753);for(const e of[-521,-425,-319,361,435,584])i(e,4,-1030,43,8,119,9402210),i(e,12,-1033,32,9,92,11571572);for(let e=-57;e<=14;e++){const n=-1098+Cl(97,Hr(e)*10),s=Rr(2,(1+zi((e+18)*.088))*38+Ee(e*.57)*7+t()*4);for(let o=0;o<5;o++){const r=Rr(3,s*(1-.22*o)+t()*6);i(-145+e*8,r/2,n+o*23,8.1,r,24,7565899),t()>.5?i(-145+e*8,r+2,n+o*23,7.8,5+t()*7,12,4279610):i(-145+e*8,r+4,n+o*23,6,7+t()*3,11,13283219)}}i(-126,13,-1012,105,26,66,10181956),i(-126,26,-1012,110,3,72,6702909);for(let e=-6;e<=6;e++)for(const n of[7,15,23])i(-126+e*7,n,-978,3,4,2,3353899)}function vM(i,t){const e=[6052947,6906448,7629397,4738890,6840919],n=[7828292,10784848,7500354,5200442,9338437];for(let o=-42;o<=0;o++)for(let r=-64;r<=-20;r++){const a=o*3,c=r*3,l=Cl(65,yi(57-Hr(a+76)*.52+.56*(c+134)+2*zi(o*.54)+2*Ee(r*.52)+t()*4));if(!(l<.2)){if(i(a,l*.5,c,3.02,l,3.02,e[yi(t()*5)]),l>=8&&i(a,l,c,3.1,1.35,3.08,n[yi(t()*5)]),l>=9&&t()<.16)i(a,l+1.4,c,2.6+t()*2.4,1.5+t()*1.75,3,4542260),i(a+.3,l+2.68,c+.32,2.2,1.35,2.1,6582338);else if(l>=18&&t()<.22)for(let f=0;f<3;f++){const h=a-1+t()*2.3,u=c-1+t()*2;i(h,l+1.03,u,.23,1.58,.23,7301428),i(h,l+1.91,u,.49,.52,.43,f%2?15383639:12940851)}}}function s(o,r,a,c){const l=(h,u,d,m,g,x,p)=>i(o+h*c,r+u*c,a+d*c,m*c,g*c,x*c,p),f=[1716265,2702125,3754543,4215605];for(let h=0;h<8;h++)l(-yi(h/3)*.66,h*2.25,0,1.74,2.3,1.65,4011305);for(let h=0;h<7;h++){const u=h%2===0?-1:1,d=5+yi(t()*7),m=6+t()*8;for(let g=0;g<d;g++)l(-1+g*u,m+g*.72,0,1.58,1.34,1.4,4405034);for(let g=0;g<45;g++){const x=-1+u*d+t()*9-4.5,p=t()*8-4,_=yi(1+3*t());l(x,m+d*.72+_,p,1+3*t(),1+_*.43,1+t()*2.87,f[_-1])}}}s(-82,52,-134,1.06),s(-58,45,-134,.61),s(-44,35,-143,.38)}function bM(i,t){const e=pp(i),n=[15391166,7569798,6511955,4212818,13996620,10504759,4547186,15656919];for(const s of Gn)for(let o=0;o<3;o++)for(let r=0;r<29;r++){const a=s*(2.69+o*4.82),c=r*17+o*19+44+s,l=-775+((r*35+Ee(c)*7+13*o+1020+s*t*(15-o*1.8))%1020+1020)%1020,f=c%11===0,h=c%13===0,u=f?10.4:h?8.7:5.31,d=h?14723669:n[c%8];e(a,de+.79,l,2.22,1.44,u,d),e(a,de+1.87,l-.15*s,2,1.1,u-.7,3228234),e(a,de+2.4,l-.17*s,2,.22,u-1,d),f&&e(a,de+2.44,l-1.13*s,2.38,2.97,u-2.22,14867918);for(const m of Gn)e(a+.73*m,de+.92,l+u*.5,.44,.29,.23,s>0?16772543:15823432),l>-413&&(e(a+m*1.1,de+.54,l-u*.31,.38,.97,.97,3289138),e(a+m*1.1,de+.54,l+u*.31,.38,.97,.97,3289138))}}function Nf(i,t,e,n,s,o,r,a){const c=n+a*e*t;function l(u,d,m,g,x,p,_){i(c+u*o*a,d*o,s+m*o,g*o,x*o,p*o,_)}const f=r===2?10439991:2440003,h=15919832;l(0,.6,0,24,2.1,7.3,f),l(0,1.98,0,25.2,.86,7.87,r===1?h:f);for(let u=0;u<4;u++)l(12+u,1.31,0,1.36,2.11,7-u*1.8,f);if(l(0,2.42,0,25.45,.28,7.62,h),r===0){l(-1.8,3.66,0,19.66,2.43,6.83,h),l(-1.8,4.11,0,19.71,1.21,6.93,2637898);for(let u=0;u<11;u++)l(-10+u*1.71,4.11,0,.25,1.31,7.09,h);l(-1.7,5.1,0,20.63,.65,7.51,h),l(2.92,6.67,0,8.22,2.61,6.14,h),l(3.42,7.1,0,7.42,1.43,6.37,3755863),l(2.88,8.07,0,9.21,.5,6.93,h),l(-4.5,7.33,0,2.34,4.2,3.5,12210738),l(-4.5,9.5,0,2.41,.69,3.65,2698799),l(2,10.43,0,.34,4.58,.35,5586476),l(1,12.62,0,2.41,1.16,.42,15036733),l(-8.6,6.17,0,3.77,1.5,5.78,11695160)}else if(r===1){l(-.6,3.62,0,9.23,2.92,5.53,h),l(1,14.63,0,.33,27.3,.32,4537907);for(let u=0;u<17;u++){const d=(17-u)*.65;l(.44-d*.5,5.8+1.23*u,0,d,1.25,.36,h),u<12&&l(1.55+(12-u)*.36,4.2+1.52*u,0,(12-u)*.69,1.54,.33,15783342)}}else{l(-9.44,5,0,4.62,6.2,6.64,h),l(-9.44,7.44,0,5,.88,7.2,3361109);for(let u=0;u<5;u++)for(let d=0;d<3;d++)l(-5+u*3.65,4.32,2.25*(d-1),3.44,2.15+(u+d)%3,2.09,[11756865,3561319,13933651][(u+d)%3])}for(let u=0;u<64;u++){const d=u/64,m=u*27.72-t*.72,g=12-62*d;for(const x of Gn){const p=x*(2.52+9*d+Ee(m)*.92);l(g,.18+.22*zi(m),p,1.45+2.75*(1-d),.33,1.2+1.1*Ee(m*1.31),d<.4?15987161:10336429)}}}function MM(i,t){for(let e=0;e<8;e++){const n=1.22+.48*Ee(e*17.7),s=-35+e*12+41*Ee(t*.108+e*2.9),o=-221-e*11,r=147+13*Ee(e*3.8)+3*Ee(t*.7+e),a=.39+.31*Ee(t*3.5+e*3);i(s,r,o,n,.51*n,.77*n,5264729);for(const c of Gn)for(let l=0;l<6;l++){const f=c*l*.11*Ee(e*4+t*.46),h=(l<4?l*a:3*a-(l-3)*.27)+f;i(s+c*n*(l*.53+.37),r+n*h,o,.62*n,(l<4?.75:.51)*n,.62*n,l>=3?3161153:6841438)}}}class yM{constructor(t){this.canvas=t;const e=this.renderer=new R1({canvas:t,antialias:!0,alpha:!1,powerPreference:"high-performance"});this.scene=new Qc,this.camera=new Dn(43,1,1.2,5800),this.reflected=new Dn(43,1,1.2,5800),this.image=new Fi(832,512,{minFilter:ci,magFilter:ci});const n=new Fi(2048,2048);n.depthTexture=new ml(2048,2048),this.shadow=n;const s=new gu(-355,355,355,-355,1,2100),o=new $(55,60,-366);s.position.set(-830,500,340).add(o),s.lookAt(o),s.updateMatrixWorld();const r=this.uniforms={time:{value:0},sun:{value:new $(.115,.117,-1).normalize()},sunlight:{value:s.projectionMatrix.clone().multiply(s.matrixWorldInverse)},depth:{value:n.depthTexture},mirror:{value:new le},reflection:{value:this.image.texture}},a=new an({uniforms:r,vertexShader:F0,fragmentShader:dM}),c=jn(10111),l=Yc(24e3,a);xM(l.box,c),_M(l.box,c),vM(l.box,c),this.world=l.mesh,this.scene.add(l.mesh),this.scene.overrideMaterial=new b1,e.setRenderTarget(n),e.render(this.scene,s),this.scene.overrideMaterial.dispose(),this.scene.overrideMaterial=null,e.setRenderTarget(null);const f=uM(r);this.ocean=mM(r);const h=Yc(900,new an({uniforms:r,vertexShader:F0,fragmentShader:pM}));gM(h.box,c),this.clouds=h.mesh,this.moving=Yc(3200,a),this.scene.add(f,this.ocean,this.clouds,this.moving.mesh)}draw(t,e=!0){const n=e?t:0,{camera:s,renderer:o,scene:r,uniforms:a,reflected:c}=this,l=this.canvas.clientWidth||innerWidth,f=this.canvas.clientHeight||innerHeight,h=l/f,u=fM((h-.5)/.95),d=this.width!==l||this.height!==f;d&&(this.width=l,this.height=f,o.setPixelRatio(Cl(devicePixelRatio,2,lM(25e5/(l*f)))),o.setSize(l,f,!1),s.aspect=c.aspect=h,s.fov=c.fov=Er(44,43,u),s.updateProjectionMatrix(),c.updateProjectionMatrix(),a.sun.value.set(Er(-.014,.115,u),Er(.132,.117,u),-1).normalize());const m=Er(.016,.087,u);s.position.set(Er(67,0,u)+1.23*Ee(.144*n),104+.4*Ee(.21*n),Er(112,0,u)),s.rotation.x=-m;const{mesh:g,box:x,flush:p}=this.moving;g.count=0,a.time.value=n,this.clouds.position.x=37*Ee(.028*n),bM(x,n);const _=(v,b)=>((v*n+b*.5)%b-b*.5)/v;Nf(x,_(3.7,601),3.7,41,-332,1.08,0,1),Nf(x,_(1.9,790),1.9,-48,-444,.94,1,-1),Nf(x,_(1.1,1350),1.1,285,-739,3.54,2,-1),MM(x,n),p(),(d||Hr(n-this.lastMirror)>.68)&&(this.lastMirror=n,c.position.copy(s.position),c.position.y*=-1,c.rotation.x=m,c.updateMatrixWorld(),a.mirror.value.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse),this.ocean.visible=!1,o.setRenderTarget(this.image),o.render(r,c),o.setRenderTarget(null),this.ocean.visible=!0),o.render(r,s)}}const xe=i=>document.querySelector(i),Dt={menu:xe("#menu"),hud:xe("#hud"),overlay:xe("#overlay"),dialog:xe(".dialog"),sound:xe("[data-action=mute]"),pause:xe("[data-action=pause]"),settings:xe("[data-action=settings]"),world:xe("#world"),size:xe("#size"),growth:xe("#growth"),level:xe("#level"),pickup:xe("#pickup"),tips:xe("#tips"),stick:xe("#stick"),radio:xe("#radio"),sender:xe("#sender"),message:xe("#message")},Ie={music:63,effects:78,muted:!1,motion:!matchMedia("(prefers-reduced-motion)").matches};try{Object.assign(Ie,JSON.parse(localStorage.getItem("baycrush-prefs")))}catch{}const Ae=new g_(Ie);function Cu(){const i=Ie.muted?"Unmute audio":"Mute audio";Dt.sound.innerHTML=Yo(Ie.muted?"muted":"sound"),Dt.sound.setAttribute("aria-label",i),Dt.sound.title=i+" (M)",Vr=-1/0,Ae.levels(),Fn&&(Fn.motion=Ie.motion);try{localStorage.setItem("baycrush-prefs",JSON.stringify(Ie))}catch{}}for(const i of document.querySelectorAll("i[data-icon]"))i.innerHTML=Yo(i.dataset.icon);xe("h1").innerHTML=aM();let Kh,Vr=-1/0;try{Kh=new yM(xe(".cover"))}catch(i){console.error(i)}function SM(i){if(!Kh||Dt.menu.hidden||document.hidden)return;const t=Ie.motion&&!di;Vr!==-1/0&&(!t||i-Vr<40)||(Vr=i,Kh.draw(i*.001,Ie.motion))}let Ht,Fn,Ii,Zr,wu,mp,Zh,Jh,Ma,Ps=!1,di="",wa=!1,Pl=!1;Cu();const Dl=new Set;let Ue=null;function xp(){Dl.clear(),Ue=null,Dt.stick.hidden=!0}function Il(i){Ps=i,xp(),Ma=performance.now(),Ae.play(i)}function gp(i){xe(".tools").hidden=!1,Dt.menu.hidden=Dt.settings.hidden=!i,i&&(Vr=-1/0),Dt.hud.hidden=Dt.pause.hidden=i,Dt.world.hidden=i}function _p(){const i=Ht.player.d;(Ht.escape||Dt.hud.style.opacity)&&(Dt.hud.style.opacity=Ht.escape?1-Ht.escape.pull:"");const t=jp(i);t!==Jh&&(Dt.size.textContent=Jh=t),Ii===0&&i>=4&&Ae.phase===0&&(Qh(Yh(Ht,Ii)),Ae.phase=1,Ae.chime());const e=Yh(Ht,Ii);Ht.escape&&e==="Outer Space"&&jc!==e?Qh(e):e!==jc?(jc=e,ul=Ht.t):Ht.t-ul>.34&&Dt.level.textContent!==e&&(Dt.level.innerHTML=Yo("pin")+e);const n=rs[0][1],s=Go(Math.log(i/n)/Math.log(rs.at(-1)[2]/n),0,1)*100;Dt.growth.style.width=s+"%";const o=Ht.response?.chatter,r=o?Ht.t-o.start:1/0;Dt.radio.hidden=r>3.5||Ht.finished,Dt.radio.hidden||(Dt.message.textContent!==o.line&&(Dt.sender.textContent=o.from,Dt.message.textContent=o.line),Dt.radio.style.opacity=Math.min(1,r*9,(3.5-r)*4))}function EM(i,t,e=Ht){wu++,!(e.player.d>i.max)&&Fn.eat(i,e,t)}function TM({name:i,ratio:t,earth:e,goal:n,partial:s}){if(e?Ae.earth():n?Ae.chime(!0):t>.11&&Ae.bite(t),!(!n&&!e&&!s&&(Zr-Zh<.42||t<.3))){Zh=Zr,Dt.pickup.textContent=i;for(const o of Dt.pickup.getAnimations())o.cancel();Dt.pickup.animate([{opacity:.8,transform:"translate(-50%, 0) scale(.8)"},{opacity:1,transform:"translate(-50%, -22%) scale(1.04)",offset:.18},{opacity:1,transform:"translate(-50%, -35%)",offset:.64},{opacity:0,transform:"translate(-50%, -68%)"}],{duration:e||n?1450:s?1050:720,easing:"ease-out"})}}function vp(i,t){Ii=i,Ht=sM(i,t),Ht.onEat=EM,Ht.onEvent=(e,n)=>Ae.event(e,n),Ae.react(Ht.player.d,Ht.response.audio),Fn.impact=TM,Ht!==t&&Fn.enter(Ht,!!t),Fn.motion=Ie.motion,Ae.phase=Ii===0?0:Ii+1,mp=0,Zh=-2,Jh="",Dt.tips.style.opacity=Ii===0?1:0,t?t!==Ht&&(ul=Ht.t):Qh(Yh(Ht,i)),_p(),t||Fn.render(Ht,0)}let jc,ul;function Qh(i){jc=i,ul=Ht.t,Dt.level.innerHTML=Yo("pin")+i}function bp(){dl();try{Fn??=new i_(Dt.world)}catch(i){console.error(i),Qo("graphics");return}Pl=!0,gp(!1),Zr=wu=0,vp(0),Il(!0),Ae.play(!0,!0),Ie.motion&&Dt.world.animate([{opacity:.3,transform:"scale(1.14)"},{opacity:1,transform:"scale(1)"}],{duration:430,easing:"ease-out"})}function AM(){let i=0,t=0;for(const e of Dl)(e==="KeyW"||e==="ArrowUp")&&t--,(e==="KeyS"||e==="ArrowDown")&&t++,(e==="KeyA"||e==="ArrowLeft")&&i--,(e==="KeyD"||e==="ArrowRight")&&i++;return!i&&!t&&Ue?[Ue.x,Ue.z]:[i,t]}function Mp(i){if(requestAnimationFrame(Mp),Dt.menu.hidden||SM(i),di==="won"&&Ie.motion&&(Fn.render(Ht,Math.min(.08,(i-Ma)*.001),1),Ma=i),!Ps)return;const t=Go((i-Ma)*.001,0,Ht.escape?.5:.09);if(Ma=i,Ht.finished&&Ii===rs.length-1){const l=Math.min(1,(mp+=t)/3.24);l>.55&&(Dt.hud.hidden=xe(".tools").hidden=!0),Fn.render(Ht,t,l),l>=1&&(Pl=!1,Qo("won"));return}const[e,n]=AM(),s=Math.cos(Ht.yaw),o=Math.sin(Ht.yaw),r=e*s-n*o,a=e*o+n*s;Ht.started&&(Zr+=t);const c=iM(Ht,r,a,t);Ae.react(Ht.player.d,Ht.response.audio),Ht.escape&&Ae.lift(Ht.escape.elapsed),Ht.terrain?.dug&&Ae.erode(Ht.terrain.kind,Math.min(1,Math.hypot(r,a))),Ht.started&&Ii===0&&(Dt.tips.style.opacity=0),_p(),Fn.render(Ht,c),Ht.finished&&Ii<rs.length-1&&vp(Ii+1,Ht)}const Gi=(i,t,e,n=!1)=>'<button data-action="'+i+'" class="pixel '+(n?"primary":"secondary")+'">'+Yo(e)+t+"</button>",RM=(i,t)=>'<button data-action="'+i+'" class="fine">'+t+"</button>",CM=()=>Math.floor(Zr/60)+":"+String(Math.floor(Zr%60)).padStart(2,"0"),V0=()=>'<div class="score"><div>'+wu.toLocaleString("en-US")+"<span>Eaten</span></div><div>"+CM()+"<span>Play time</span></div></div>";function Qo(i){di||(wa=Ps),Il(!1),di=i;let t,e,n=!0;if(i==="help")t="How to play",e='<div class="keys"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> &nbsp; or &nbsp; <kbd>←</kbd><kbd>↑</kbd><kbd>↓</kbd><kbd>→</kbd></div><p>Move with the keys, hold the mouse button to steer, or drag on a touchscreen.</p><p>Carve through the ground as you move. Glide over anything smaller than you to eat it and grow.</p><p>Take a bite out of a bridge or a building before you can eat it whole. Keep growing through Earth and swallow the Sun to win.</p>'+Gi(wa?"back":"play",wa?"Back":"Play","play",!0);else if(i==="settings"){t="Settings";const s=(o,r)=>"<label>"+r+'<input type="range" min="0" max="100" id="'+o+'" value="'+Ie[o]+'"></label>';e=s("music","Music")+s("effects","Sound FX")+'<label>Audio on<input type="checkbox" id="enabled" '+(Ie.muted?"":"checked")+'></label><label>Camera effects<input type="checkbox" id="motion" '+(Ie.motion?"checked":"")+"></label>"+(document.fullscreenEnabled?RM("fullscreen",Yo("fullscreen")+(document.fullscreenElement?"Exit full screen":"Full screen")):"")+Gi("back","Done","check",!0)}else i==="pause"?(t="Paused",e=V0()+'<div class="stack">'+Gi("resume","Resume","play",!0)+Gi("settings","Settings","settings")+Gi("help","How to play","gamepad")+Gi("home","Main menu","home")+"</div>"):i==="home"?(t="End this run?",e='<p>Returning to the main menu will reset your progress.</p><div class="stack">'+Gi("resume","Keep playing","play",!0)+Gi("quit","End run","home")+"</div>"):i==="won"?(t="Sun consumed!",n=!1,Dt.overlay.classList.add("winner"),e='<div class="victory">'+V0()+'</div><div class="stack">'+Gi("play","Play again","retry",!0)+Gi("quit","Main menu","home")+"</div>"):(t="WebGL unavailable",e="<p>Baycrush needs WebGL 2 to render the city. Turn on hardware acceleration or try another browser.</p>");Dt.overlay.hidden=!1,Dt.menu.inert=!0,xe(".tools").inert=!0,Dt.dialog.innerHTML=(n?'<button class="pixel icon" data-action="back" aria-label="Close">'+Yo("close")+"</button>":"")+'<h2 id="dialogTitle" class="'+(i==="won"?"final":"")+'">'+t+"</h2>"+e,Dt.dialog.scrollTop=0,Ie.motion&&Dt.dialog.animate([{transform:"scale(.9)",opacity:.6},{transform:"scale(1)",opacity:1}],{duration:145,easing:"ease-out"}),i==="won"&&Dt.dialog.querySelector(".primary").focus({preventScroll:!0})}function dl(){Dt.overlay.hidden=!0,Dt.overlay.classList.remove("winner"),Dt.menu.inert=xe(".tools").inert=!1,Dt.dialog.innerHTML="",di=""}function tu(){if(di!=="won"){if(wa&&di!=="pause"){Qo("pause");return}dl(),wa&&Pl&&Il(!0)}}function yp(){Ie.muted=!Ie.muted,Cu(),xe("#enabled")&&(xe("#enabled").checked=!Ie.muted)}document.addEventListener("click",async i=>{if(i.target===Dt.overlay){tu();return}const t=i.target.closest("[data-action]");if(!t)return;const e=t.dataset.action;switch(Ae.unlock(),e==="mute"&&yp(),Ae.click(),t.blur(),e){case"play":bp();break;case"quit":dl(),Pl=!1,gp(!0);break;case"back":tu();break;case"resume":dl(),Il(!0);break;case"help":case"pause":case"settings":case"home":Qo(e);break;case"fullscreen":try{document.fullscreenElement?await document.exitFullscreen():await document.documentElement.requestFullscreen()}catch{t.textContent="Full screen unavailable"}}});Dt.dialog.addEventListener("input",i=>{const t=i.target;t.id==="enabled"?Ie.muted=!t.checked:t.id==="motion"?Ie.motion=t.checked:Ie[t.id]=Number(t.value),Cu()});Dt.dialog.addEventListener("change",i=>{i.target.id==="effects"&&Ae.bite(.72),i.target.id==="music"&&Ae.a&&Ae.note(Ae.a.currentTime,587,.63,.49,"triangle",Ae.music)});window.addEventListener("keydown",i=>{if(!(i.altKey||i.metaKey||i.ctrlKey)){if(i.code==="KeyM"&&!i.repeat){yp();return}if(i.code==="Escape"||i.code==="KeyP"){if(i.repeat||Ps&&Ht.finished)return;di?tu():Ps&&Qo("pause");return}if(!di){if(!Ps){["Enter","Space"].includes(i.code)&&!i.repeat&&!i.target.closest("button")&&(i.preventDefault(),Ae.unlock(),bp());return}/^(Key[WASD]|Arrow(Left|Right|Up|Down))$/.test(i.code)&&(i.preventDefault(),Dl.add(i.code))}}});window.addEventListener("keyup",i=>Dl.delete(i.code));function Sp(i){if(!Ue||i.pointerId!==Ue.id)return;const t=i.clientX-Ue.ox,e=i.clientY-Ue.oz,n=Math.hypot(t,e),s=n<6?0:1/Math.max(Ue.touch?46:80,n);Ue.x=t*s,Ue.z=e*s,Ue.touch&&(Dt.stick.firstElementChild.style.transform="translate("+Ue.x*42+"px,"+Ue.z*42+"px)")}Dt.world.addEventListener("pointerdown",i=>{if(!Ps||Ue||i.button!==0)return;Dt.world.setPointerCapture(i.pointerId);const t=i.pointerType!=="mouse";Ue={id:i.pointerId,touch:t,ox:t?i.clientX:innerWidth/2,oz:t?i.clientY:innerHeight/2},t&&(Dt.stick.style.left=Ue.ox+"px",Dt.stick.style.top=Ue.oz+"px",Dt.stick.hidden=!1),Sp(i)});Dt.world.addEventListener("pointermove",Sp);Dt.world.addEventListener("lostpointercapture",i=>{Ue?.id===i.pointerId&&(Ue=null,Dt.stick.hidden=!0)});window.addEventListener("resize",()=>{Vr=-1/0,Fn&&(Fn.resize(),!Ps&&Ht&&Fn.render(Ht,0,di==="won"?1:0))});document.addEventListener("fullscreenchange",()=>{di==="settings"&&Qo(di)});document.addEventListener("visibilitychange",()=>{document.hidden&&Ps&&!Ht.finished&&Qo("pause")});window.addEventListener("blur",xp);requestAnimationFrame(Mp);
