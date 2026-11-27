// A low-resolution colour pass softens the street. The same camera draws the
// selected building at full resolution over it, with the original scene lights.
import { WebGLRenderTarget, ShaderMaterial, Vector2 } from 'three'
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js'

export class StreetFocus {
  constructor(){
    this.target=new WebGLRenderTarget(1,1,{depthBuffer:true})
    this.quad=new FullScreenQuad(new ShaderMaterial({
      uniforms:{street:{value:this.target.texture},pixel:{value:new Vector2()},amount:{value:0}},
      depthTest:false,depthWrite:false,
      vertexShader:'varying vec2 coord; void main(){coord=uv; gl_Position=vec4(position.xy,0.0,1.0);}',
      fragmentShader:`varying vec2 coord;
        uniform sampler2D street;
        uniform vec2 pixel;
        uniform float amount;
        void main(){
          vec3 center=texture2D(street,coord).rgb;
          vec3 soft=center*.2;
          soft+=.2*texture2D(street,coord+pixel).rgb;
          soft+=.2*texture2D(street,coord-pixel).rgb;
          soft+=.2*texture2D(street,coord+vec2(pixel.x,-pixel.y)).rgb;
          soft+=.2*texture2D(street,coord+vec2(-pixel.x,pixel.y)).rgb;
          gl_FragColor=vec4(mix(center,soft*.75,amount),1.);
          #include <colorspace_fragment>
        }`
    }))
  }
  render(renderer,scene,camera,index,amount,w,h){
    this.target.setSize(Math.max(1,Math.round(w*.8)),Math.max(1,Math.round(h*.8)))
    const uniforms=this.quad.material.uniforms
    uniforms.amount.value=amount;uniforms.pixel.value.set(2.4/w,2.4/h)
    renderer.setRenderTarget(this.target);renderer.render(scene,camera)
    renderer.setRenderTarget(null);this.quad.render(renderer)
    const background=scene.background
    renderer.autoClear=false;scene.background=null;camera.layers.set(index+1)
    renderer.clearDepth();renderer.render(scene,camera)
    camera.layers.set(0);scene.background=background;renderer.autoClear=true
  }
}
