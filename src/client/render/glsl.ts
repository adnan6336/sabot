/** first lines of every shader */
export const HEAD = /*glsl*/`precision highp float; precision highp int; precision highp sampler2D; precision highp sampler2DShadow;
#define sat(x) clamp(x,0.,1.)
uniform vec3 uCam,uSun; uniform float uTime,uThermal;
/* thermal sight: cold is deep blue and violet, warm is orange and yellow */
vec3 thm(float v){vec3 c=mix(vec3(.07,.07,.20),vec3(.47,.37,.69),sat(v*2.2));c=mix(c,vec3(.98,.50,.30),smoothstep(.46,.62,v));return mix(c,vec3(1.,.91,.60),smoothstep(.62,.92,v));}
`;
/** light, shadows and haze: the look of the whole game */
export const VLIGHT = /*glsl*/`
uniform vec4 uFog; uniform vec3 uFogA,uFogB; uniform mat4 uShM; uniform vec4 uShP; out vec4 vFog; out vec3 vSh;
void haze(vec3 w,vec3 n){vec3 d=w-uCam;float L=length(d)+.001;d/=L;float f=1.-exp(-max(0.,L-uFog.y)*uFog.x*exp(-max(0.,w.y)*uFog.z));float s=max(dot(d,uSun),0.);s*=s;s*=s;vFog=vec4(mix(uFogA,uFogB,sat(s*uFog.w))*f,1.-f);vSh=(uShM*vec4(w+n*uShP.z,1.)).xyz;}
`;
export const LIGHT = /*glsl*/`
uniform vec3 uSunC,uSky,uGnd,uHor; uniform sampler2DShadow uShS,uShD; uniform vec4 uShO,uShP; in vec4 vFog; in vec3 vSh;
/* 0 = shade, 1 = sun: what stands still and what moves are looked up apart */
float sunK(){vec2 d=vSh.xy*uShO.xy+uShO.zw;
#ifdef HARD
 return texture(uShS,vSh)*texture(uShD,vec3(d,vSh.z));
#else
 vec2 e=vec2(uShP.x,-uShP.x)*.9;float s=texture(uShS,vSh+vec3(e.x*.45,e.x,0.))+texture(uShS,vSh+vec3(e.y,e.x*.45,0.))+texture(uShS,vSh+vec3(e.y*.45,e.y,0.))+texture(uShS,vSh+vec3(e.x,e.y*.45,0.));
 e=vec2(uShP.y,-uShP.y)*.9;float q=texture(uShD,vec3(d+vec2(e.x*.45,e.x),vSh.z))+texture(uShD,vec3(d+vec2(e.y,e.x*.45),vSh.z))+texture(uShD,vec3(d+vec2(e.y*.45,e.y),vSh.z))+texture(uShD,vec3(d+vec2(e.x,e.y*.45),vSh.z));return s*q*.0625;
#endif
}
/* light bends softly around edges; shade is never black, it takes the colour of the sky */
vec3 lit(vec3 al,vec3 N,float ao,float sh){float d=dot(N,uSun);vec3 am=mix(uGnd,uSky,N.y*.5+.5)+uHor*sat(-dot(N.xz,uSun.xz)*1.3+.15)*(1.-abs(N.y)*.6);return al*(uSunC*(sat(d*.84+.16)*sh)+am*ao);}
/* bright tones fade into white instead of being cut off; the root turns light into screen values */
vec3 show(vec3 c){vec3 h=clamp(.5+(1.-c)*1.6,0.,1.);return sqrt(max(mix(vec3(1.),c,h)-.3125*h*(1.-h),0.));}
vec4 outc(vec3 c){return vec4(show(c*vFog.a+vFog.rgb),1.);}
vec4 heat(float v){return vec4(thm(mix(v,.40,(1.-vFog.a)*(v>.5?.45:1.))),1.);}
`;
export const NOISE = /*glsl*/`
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
`;
export const QROT = /*glsl*/`vec3 qrot(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
`;
/** fine pattern for dissolving things without sorting them */
export const DITH = /*glsl*/`float dith(){vec2 p=floor(gl_FragCoord.xy);return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
`;
export const FSQ_VS = 'in vec3 position; out vec2 vUv; void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
