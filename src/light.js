import * as T from 'three'

// Retain the grain of the individual voxels across a greedily meshed face.
// Local coordinates keep the pigment fixed to moving and tumbling pieces.
export function blockMaterial() {
  const material=new T.MeshLambertMaterial()
  material.onBeforeCompile=shader=>{
    shader.vertexShader='attribute float pitch; varying vec4 cells;\n'+
      shader.vertexShader.replace('#include <begin_vertex>', `
        #include <begin_vertex>
        vec3 dims=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
        cells=vec4((position+.5)*round(dims/max(pitch,.00001))-.05*normal,pitch<0.?pitch:smoothstep(.011,.036,pitch));
      `)
    shader.fragmentShader='varying vec4 cells;\n'+
      shader.fragmentShader.replace('#include <color_fragment>', `
        #include <color_fragment>
        if (cells.w>0.) {
          vec3 a=fract(floor(cells.xyz)*vec3(.1031,.11369,.13787)+.15);
          a+=dot(a,a.yxz+19.19);
          float grain=fract((a.x+a.y)*a.z);
          diffuseColor.rgb*=1.+cells.w*(.145*(grain-.5)-.09*step(.957,grain));
        }
      `).replace('#include <opaque_fragment>',`
        if(cells.w<0.) outgoingLight=diffuseColor.rgb*(-cells.w);
        #include <opaque_fragment>
      `)
  }
  return material
}

// The camera measures distance in player diameters, so a single contact
// shadow kernel fits the weave of a napkin as well as a city skyline.
export class Light {
  scene = new T.Scene()
  camera = new T.Camera()
  constructor(renderer) {
    this.target = new T.WebGLRenderTarget(1,1,{
      depthTexture:new T.DepthTexture(1,1),
      colorSpace:T.SRGBColorSpace, samples:Math.min(renderer.capabilities.maxSamples,4)
    })
    const material=new T.ShaderMaterial({
      depthWrite:false, depthTest:false,
      uniforms:{
        photo:{value:this.target.texture}, depth:{value:this.target.depthTexture},
        lens:{value:new T.Vector4()}, size:{value:new T.Vector2()},
        space:{value:false},oldView:{value:null},mixLevel:{value:1}
      },
      vertexShader:`
        varying vec2 coord;
        void main() {
          coord=uv;
          gl_Position=vec4(position.xy,0.,1.);
        }`,
      fragmentShader:`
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
        }`
    })
    this.uniforms=material.uniforms
    this.scene.add(new T.Mesh(new T.PlaneGeometry(2,2),material))
  }
  resize(r) {
    const size = r.getDrawingBufferSize(this.uniforms.size.value)
    this.target.setSize(size.x,size.y)
    this.history?.setSize(size.x,size.y)
  }
  render(r,scene,camera,space,blend=1) {
    const {near,far,aspect,fov}=camera, k=Math.tan(fov*Math.PI/360)
    this.uniforms.lens.value.set(k*aspect,k,near,near/far-1)
    this.uniforms.space.value=space
    r.setRenderTarget(this.target)
    r.clear()
    r.render(scene,camera)
    if (blend<0 && !this.history) this.history=new T.WebGLRenderTarget(this.target.width,this.target.height,
      {depthBuffer:false,colorSpace:T.SRGBColorSpace})
    this.uniforms.mixLevel.value=blend<0 ? 1:blend
    this.uniforms.oldView.value=blend>=0 && blend<1 ? this.history.texture:null
    r.setRenderTarget(blend<0?this.history:null)
    r.clear()
    r.render(this.scene,this.camera)
    r.setRenderTarget(null)
  }
}
