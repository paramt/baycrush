// Models use a common one-unit footprint so tiny planes and distant fleets
// can share meshes between the Bay and world-map scales.
function city(w,n,sf=false) {
  const m=w.model(), rand=w.random
  const roofs=[0xffae61,0x60bdd9,0xd0eff3,0xff836d,0xfdebaf,0xf8f1dc,0x8fd5d4]
  const facades=[0x9cb4c0,0xbedbe6,0xafc8e5,0xa2cff1,0xffccac,0xc9d4ed]
  const unit=1/n
  for(let x=0;x<n;x++) for(let z=0;z<n;z++){
    const i=(x+.5)*unit-.5, k=(z+.5)*unit-.5, dist=Math.hypot(i,k)
    if(dist>.485 || sf&&i>.32&&k<-.2) continue
    const core=sf?Math.hypot(i-.22,k+.18):dist
    const h=core<.2? (.282+rand()*.18-core):(.049+.08*rand())
    const c=facades[Math.floor(rand()*facades.length)]
    m.box(i,.006,k,unit,.012,unit,rand()<.25?0x9cc56d:0x77849d)
    if(sf&&x===n-3&&[2,3,4].includes(z)) continue
    if(rand()<.08&&core>.25){ m.box(i,.042,k,unit*.7,.07,unit*.7,0x45ac6a); continue }
    m.box(i,h*.5,k,unit*.79,h,unit*.8,c)
      .box(i,h+.006,k,unit*.86,.026,unit*.87,h>.18?0xf9fff9:roofs[Math.floor(rand()*roofs.length)])
    if(h>.17) m.box(i,h*.62,k,unit*.8,.022,unit*.81,0x709aba)
      .box(i,h+.026,k,unit*.42,.023,unit*.39,c)
  }
  if(sf) {
    const x=(n-2.5)*unit-.5
    // Transamerica Pyramid and stepped glass crown of Salesforce Tower.
    for(let j=0;j<10;j++){
      const s=.112-j*.011
      m.box(x,.035+j*.058,-.266,s,.063,s,0xfff9e4)
      const t=.093-Math.max(0,j-6)*.01
      m.box(x,.035+j*.065,-.098,t,.065,t,j===9?0xc2edff:0x5699cb)
        .box(x,.057+j*.065,-.098,t+.003,.009,t+.003,0x93d7f3)
    }
    m.box(-.226,.029,-.04,.365,.065,.114,0x4eaf5c)
    m.box(-.095,.106,.137,.01,.16,.01,0xd43a33)
    m.box(-.095,.172,.137,.044,.02,.044,0xfbf6e4)
  }
  return m
}
function wood(w,tropical) {
  const m=w.model()
  for(let i=0;i<13;i++) {
    const a=i*2.39996,r=.12*Math.sqrt(i),x=r*Math.cos(a),z=r*Math.sin(a),h=.12+w.random()*.19
    m.box(x,h*.35,z,.056,h*.7,.056,0x925c41)
    const c=tropical?0x2dbb5b:w.random()<.5?0x188667:0x318d57
    m.box(x,h*.84,z,.176,h*.77,.176,c)
    m.box(x,h*1.37,z,tropical?.15:.1,h*.37,tropical?.15:.1,tropical?0x76d53f:0x55bb5b)
  }
  return m
}
function massif(w,sand) {
  const m=w.model()
  for (let j=0;j<4;j++) {
    const x=j===0?0:.31*Math.cos(j*2.2),z=j===0?0:.31*Math.sin(j*2.2)
    const n=j===0?6:3+Math.floor(w.random()*2)
    for(let i=0;i<n;i++){
      const d=(n-i)*.109
      m.box(x+i*.012,i*.112+.058,z,d,.117,d*.91,
        (sand?[0xd28447,0xcc733f,0xd6532a,0xca542e,0xa9442b,0xe97034]:
        [0x499e56,0x7fa864,0x919b8d,0xb8c4ba,0xdbe6ef,0xffffff])[i])
    }
  }
  return m
}
function vineyard(w) {
  const m=w.model()
  m.box(0,.012,0,.93,.024,.8,0xe8ce71)
  for(let i=0;i<7;i++){
    m.box(.4-i*.13,.046,0,.093,.061,.75,i%2?0x73b548:0x4e9e56)
  }
  m.box(.14,.1,-.19,.36,.2,.24,0xfff5c1).box(.14,.21,-.19,.39,.065,.275,0xe75634)
    .box(.14,.25,-.19,.39,.055,.14,0xec6430)
    .box(.13,.1,-.069,.119,.15,.02,0x8a4935).box(.412,.18,-.18,.133,.36,.14,0xf5daad)
    .box(.412,.372,-.18,.16,.068,.16,0xb74e33)
  return m
}
function boat(w,liner) {
  const m=w.model()
  m.box(0,0,0,.93,.165,.249,0xfc553e).box(.013,.106,0,.999,.133,.272,0x264461)
    .box(.07,.108,0,.98,.129,.174,0x264461)
  if(liner) {
    for(let j=0;j<3;j++){
      m.box(-.016,.179+j*.077,0,.89-j*.073,.063,.256-j*.026,0xf7faff)
        .box(-.031,.215+j*.077,0,.82-j*.073,.021,.25-j*.026,0x4e9ac4)
    }
    for(let i=0;i<2;i++)
      m.box(-.23+i*.16,.443,0,.096,.12,.13,0xff7341).box(-.23+i*.16,.51,0,.097,.043,.13,0x252e46)
  } else {
    m.box(-.33,.253,0,.153,.21,.213,0xffffff).box(-.33,.35,0,.182,.044,.247,0xbae1ed)
      .box(-.314,.407,0,.031,.082,.033,0xfff3c3)
    for(let i=0;i<4;i++)for(let j=0;j<2;j++){
      const h=w.random()<.4?.195:.129
      m.box(-.13+.165*i,.163+h*.5,j*.126-.063,.146,h,.111,
        [0xff7244,0x4bcfbe,0xffb633,0xdee9f3,0xde4a33][(i+j*2)%5])
    }
  }
  m.box(-.597,.019,0,.242,.013,.07,0xebffff)
  for(const i of [-1,1]) m.box(-.81,.013,i*.148,.36,.009,.042,0x81e1f0,i*.3)
  return m
}
function plane(w,c) {
  const m=w.model()
  m.box(0,0,0,.977,.136,.141,0xfffaf4).box(.483,0,0,.096,.087,.102,0xf6fafb)
    .box(.425,.04,0,.075,.083,.133,0x244d85).box(-.369,.107,0,.152,.117,.03,c)
    .box(-.423,.201,0,.112,.086,.03,c).box(-.407,.039,0,.126,.042,.403,c)
  for(const i of [-1,1]){
    m.box(-.046,.013,i*.311,.157,.062,.54,0xdae8f5,-i*.378)
      .box(-.145,.044,i*.559,.154,.077,.058,c)
      .box(.065,-.054,i*.252,.154,.109,.114,c)
      .box(.128,-.067,i*.252,.062,.063,.07,0x365168)
  }
  return m
}
export function models(w) {
  const island=wood(w,false)
  island.box(0,-.03,0,.93,.073,.71,0xf6d996).box(0,-.031,0,.68,.074,.86,0xf6d996)
    .box(0,.015,0,.81,.052,.67,0x72af45).box(0,.016,0,.62,.052,.79,0x79b350)
  const fog=w.model()
  for(let i=0;i<8;i++) {
    const x=w.random()*.79-.4,z=w.random()*.34-.17,h=.111+w.random()*.15
    fog.box(x,h*.5,z,.339,h,.31,i%2?0xe7f6ff:0xffffff)
  }
  const lighthouse=w.model()
  lighthouse.box(0,.014,0,.94,.064,.59,0xffdc9d).box(.03,.028,.001,.684,.103,.707,0x927e67)
    .box(-.063,.087,0,.71,.053,.563,0x83c159)
    .box(0,.19,0,.293,.17,.282,0xffffff).box(0,.34,0,.239,.149,.235,0xe04837)
    .box(0,.472,0,.193,.121,.193,0xffffff).box(0,.554,0,.305,.046,.292,0x233653)
    .box(0,.634,0,.172,.134,.166,0xffce38).box(0,.731,0,.224,.064,.233,0xe04837)
    .box(0,.782,0,.115,.051,.127,0xe04837)
  const caisson=w.model()
  caisson.box(0,.023,0,.846,.119,.514,0xf2d095).box(0,.097,0,.673,.089,.426,0x90c151)
    .box(0,.191,-.048,.464,.165,.184,0xe6ddd0)
    .box(0,.28,-.048,.493,.04,.21,0x847e78).box(.221,.252,.086,.056,.383,.06,0xf6ebd6)
    .box(.221,.45,.086,.083,.055,.082,0x414f62)
  const lake=w.model()
  for(let i=0;i<4;i++) {
    const width=[.293,.55,.47,.27][i]
    lake.box(.047*Math.cos(i*1.7),.012,i*.22-.33,width+.063,.032,.242,0x5cd8d7)
      .box(.047*Math.cos(i*1.7),.042,i*.22-.33,width,.035,.221,0x219ade)
  }
  const sail=w.model().box(0,.045,0,.871,.135,.217,0xfff3d7)
    .box(0,.4,0,.023,.741,.029,0x694446).box(-.063,.777,0,.166,.063,.029,0xff6437)
  for(let i=0;i<5;i++) {
    const l=.075*(5-i)
    sail.box(-l*.5-.036,.197+i*.111,0,l,.112,.052,0xfffaf0)
    if(i<4) sail.box(l*.35+.034,.183+i*.11,0,l*.69,.11,.05,i%2?0xffb43e:0xff7138)
  }
  const bridge=w.model().box(0,.046,0,.984,.053,.081,0x879aaf)
  for(const x of [-.284,.284]) {
    bridge.box(x,.143,0,.022,.282,.087,0xe4eef6)
    for(const sign of [-1,1])for(let i=0;i<6;i++)
      bridge.box(x+sign*(.018+i*.033),.159-i*.016,0,.012,.174-i*.032,.024,0xe4edf5)
  }
  return {fog, lighthouse, caisson,lake,sail,bridge,island,
    boat:boat(w,false), liner:boat(w,true), air:plane(w,0xf05448), jet:plane(w,0x3c87c8),
    town:city(w,4), metro:city(w,6), sf:city(w,11,true), forest:wood(w,false), jungle:wood(w,true),
    mountain:massif(w,false), mesa:massif(w,true), vineyard:vineyard(w)}
}

export function landmarks(w) {
  const pyramid=w.model()
  for(const [x,z,d] of [[0,-.12,.71],[.37,.16,.38],[-.32,.21,.43]]) for(let i=0;i<9;i++) {
    const a=d*(1-i/9)
    pyramid.box(x,d*(i+.5)/12,z,a,d/12,a,i===8?0xffdf43:i%2?0xffc35d:0xffda81)
  }
  const paris=w.model()
  for(const i of [-1,1]) for(const j of [-1,1]) {
    for(let n=0;n<8;n++) {
      const a=.291-.033*n
      paris.box(i*a,.05+n*.09,j*a,.115,.107,.115,0x795444)
    }
  }
  paris.box(0,.33,0,.584,.067,.584,0x9f6946).box(0,.701,0,.267,.076,.267,0xa96c45)
    .box(0,.908,0,.107,.415,.107,0x9b5d39).box(0,1.17,0,.037,.227,.037,0x634536)
  const liberty=w.model().box(0,.032,0,.89,.087,.629,0xcfc796).box(0,.14,0,.49,.16,.441,0xaa9580)
    .box(0,.267,0,.403,.123,.368,0xbda891).box(0,.434,0,.293,.295,.297,0x36ac92)
    .box(0,.65,0,.198,.263,.198,0x48c491).box(0,.823,0,.166,.163,.166,0x54cf99)
    .box(0,.911,0,.269,.035,.264,0x41b39f).box(-.153,.799,0,.108,.356,.097,0x46c492)
    .box(.134,.606,.067,.14,.199,.086,0x3d9e8c).box(-.155,1.011,0,.092,.173,.086,0xa37a41)
    .box(-.155,1.125,0,.118,.135,.113,0xffbd24)
  for(let j=-1;j<=1;j++) liberty.box(j*.111,.946,0,.026,.093,.028,0x3bb893)
  const opera=w.model().box(0,.049,0,.958,.107,.65,0xce8d52)
    .box(0,.148,0,.882,.136,.58,0x52709d)
  for(const [x,h] of [[-.31,.18],[-.07,.37],[.22,.256]]) {
    for(let j=0;j<5;j++) opera.box(x-.018*j,.217+h*(j+.5)/5,0,.253-.036*j,h/5,.581-j*.096,0xfaf4e8)
  }
  const taj=w.model().box(0,.037,0,.994,.082,.799,0xffe2cc).box(0,.209,0,.592,.3,.439,0xfffff4)
    .box(0,.368,0,.351,.212,.366,0xffede6).box(0,.499,0,.257,.086,.263,0xfafaff)
    .box(0,.534,0,.114,.109,.117,0xffffff).box(0,.651,0,.026,.147,.03,0xb5793d)
    .box(0,.179,.229,.143,.189,.032,0x85485c).box(0,.283,.224,.081,.066,.044,0x82485a)
  for(const i of [-1,1]) for(const j of [-1,1]){
    taj.box(.4*i,.25,.298*j,.086,.362,.086,0xffffff)
      .box(.4*i,.43,.298*j,.121,.06,.121,0xffdeb6).box(.4*i,.489,.298*j,.07,.078,.07,0xffffff)
  }
  const torii=w.model().box(0,.67,0,1,.067,.183,0xcf2e23).box(0,.726,0,1.04,.056,.211,0x371e29)
    .box(0,.54,0,.882,.058,.116,0xdd3525).box(0,.591,0,.103,.148,.127,0xf9bb33)
  for(const i of [-1,1]) torii.box(i*.287,.336,0,.092,.662,.119,0xe63923)
    .box(i*.287,.097,0,.129,.201,.165,0x3a2f38)
  return {pyramid, liberty, paris, opera, taj, torii}
}
