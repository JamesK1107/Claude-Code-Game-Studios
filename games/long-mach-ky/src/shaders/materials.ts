import * as THREE from 'three';
/** Grey line-art look for dead land. Works from the one full-color image. */
export const INK = /* glsl */ `
vec3 inkLook(vec3 c){ float l=dot(c,vec3(.299,.587,.114)); float s=sqrt(l); float t=s<.24?.09:s<.46?.33+(s-.24)*.3:s<.7?.6+(s-.46)*.35:.86+(s-.7)*.3; return vec3(t*.98,t*.985,t*1.02); }
float hash(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); }
float vnoise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }`;
export interface SpriteUniforms { [k: string]: THREE.IUniform; map: { value: THREE.Texture | null }; restore: { value: number }; flash: { value: number }; flashColor: { value: THREE.Color }; dissolve: { value: number }; breathe: { value: number }; time: { value: number }; alpha: { value: number }; tint: { value: THREE.Color }; rim: { value: number }; rimColor: { value: THREE.Color }; squash: { value: number }; sway: { value: number }; texel: { value: THREE.Vector2 }; pivot: { value: THREE.Vector2 }; dim: { value: THREE.Vector2 } }
export function spriteMaterial(): THREE.ShaderMaterial & { uniforms: SpriteUniforms } {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { map: { value: null }, restore: { value: 1 }, flash: { value: 0 }, flashColor: { value: new THREE.Color('#fff') }, dissolve: { value: 0 }, breathe: { value: 1 }, time: { value: 0 }, alpha: { value: 1 }, tint: { value: new THREE.Color('#fff') }, rim: { value: 0 }, rimColor: { value: new THREE.Color('#F2B33D') }, squash: { value: 0 }, sway: { value: 0 }, texel: { value: new THREE.Vector2(1 / 512, 1 / 512) }, pivot: { value: new THREE.Vector2(0.5, 1) }, dim: { value: new THREE.Vector2(1, 1) } },
    vertexShader: /* glsl */ `uniform float time,breathe,squash,sway; uniform vec2 pivot,dim; varying vec2 vUv;
    void main(){ vUv=uv; vec3 p=vec3((uv-vec2(pivot.x,1.-pivot.y))*dim,0.); float h=max(p.y,0.); p.y*=1.+sin(time*2.1)*.012*breathe-squash; p.x*=1.+squash*.7-sin(time*2.1)*.006*breathe; p.x+=h*h*(sin(time*1.3)*.006*breathe+sway); gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`,
    fragmentShader: /* glsl */ `uniform sampler2D map; uniform float restore,flash,dissolve,alpha,rim,time; uniform vec3 flashColor,tint,rimColor; uniform vec2 texel; varying vec2 vUv; ${INK}
    void main(){ vec4 c=texture2D(map,vUv); float a=c.a;
      if(rim>0.){ float o=0.; for(int i=0;i<8;i++){ float g=float(i)*.785; o=max(o,texture2D(map,vUv+vec2(cos(g),sin(g))*texel*5.).a); } float e=o*(1.-a); c.rgb=mix(c.rgb,rimColor,e); a=max(a,e*rim); }
      if(a<.02) discard; float n=vnoise(vUv*18.); if(dissolve>0.&&n<dissolve*1.1) discard;
      vec3 col=mix(inkLook(c.rgb),c.rgb*tint,smoothstep(0.,1.,restore)); if(dissolve>0.) col=mix(vec3(1.,.8,.35),col,smoothstep(0.,.12,n-dissolve*1.1)); col=mix(col,flashColor,flash);
      gl_FragColor=vec4(col,a*alpha);
      #include <colorspace_fragment>
    }`,
  }) as unknown as THREE.ShaderMaterial & { uniforms: SpriteUniforms };
}
export function groundMaterial(tex: THREE.Texture, color: string, edge: string): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({ uniforms: { map: { value: tex }, color: { value: new THREE.Color(color) }, edge: { value: new THREE.Color(edge) }, restore: { value: 1 } },
    vertexShader: 'varying vec2 vUv; varying vec3 vW; void main(){ vUv=uv; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader: `uniform sampler2D map; uniform vec3 color,edge; uniform float restore; varying vec2 vUv; varying vec3 vW; ${INK}
    void main(){ vec3 c=texture2D(map,vW.xz*.16).rgb; c=mix(c,color,.25); float d=length(vW.xz*vec2(.085,.2)); c=mix(c*1.08,edge,smoothstep(.45,1.25,d)); c*=1.-.1*smoothstep(.0,.2,vnoise(vW.xz*.8)-.55); c=mix(inkLook(c),c,restore); gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
    }` });
}
